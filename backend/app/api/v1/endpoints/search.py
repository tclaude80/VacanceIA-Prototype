from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import date
import logging

from app.ai.agents.research_agent import ResearchAgent
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)


class SearchRequest(BaseModel):
    destination: str = Field(..., description="Destination city or country")
    start_date: date = Field(..., description="Travel start date")
    end_date: date = Field(..., description="Travel end date")
    budget: float = Field(..., gt=0, description="Total budget in USD")
    travelers: int = Field(1, ge=1, le=20, description="Number of travelers")
    preferences: Optional[List[str]] = Field(
        default=[],
        description="Travel preferences (e.g., 'beach', 'culture', 'adventure')"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "destination": "Tokyo, Japan",
                "start_date": "2025-03-15",
                "end_date": "2025-03-22",
                "budget": 3000,
                "travelers": 2,
                "preferences": ["culture", "food", "technology"]
            }
        }


class FlightOption(BaseModel):
    airline: str
    departure_time: str
    arrival_time: str
    duration: str
    price: float
    stops: int


class HotelOption(BaseModel):
    name: str
    rating: float
    price_per_night: float
    location: str
    amenities: List[str]


class BudgetBreakdown(BaseModel):
    flights: float = 0
    accommodation: float = 0
    activities: float = 0
    food: float = 0
    transport: float = 0
    total: float = 0


class SearchResponse(BaseModel):
    destination: str
    dates: Dict[str, str]
    travelers: int
    budget: float
    flights: List[FlightOption]
    hotels: List[HotelOption]
    activities: List[str]
    budget_breakdown: Optional[BudgetBreakdown] = None
    recommendations: str
    safety_tips: Optional[str] = None
    sustainability_tips: Optional[str] = None
    ai_provider: str
    ai_model: str


@router.post("/travel", response_model=SearchResponse)
async def search_travel_options(request: SearchRequest):
    """
    Search for travel options (flights, hotels, activities).

    This endpoint uses AI agents to research and recommend travel options
    based on user preferences and constraints.

    Supports multiple AI providers: OpenAI, Anthropic, and Google Gemini.
    Configure AI_PROVIDER in environment variables.
    """
    try:
        # Initialize research agent (uses configured AI provider)
        research_agent = ResearchAgent(temperature=0.3)

        # Prepare input for agent
        agent_input = {
            "destination": request.destination,
            "dates": {
                "start_date": request.start_date.isoformat(),
                "end_date": request.end_date.isoformat(),
            },
            "budget": request.budget,
            "travelers": request.travelers,
            "preferences": request.preferences or [],
        }

        logger.info(f"Searching travel options for {request.destination} using {settings.AI_PROVIDER}")

        # Execute research
        results = await research_agent.execute(agent_input)

        # Extract AI-generated data
        research_data = results.get("research_data", {})

        # Parse flights from AI response
        flights = []
        for flight in research_data.get("flights", []):
            try:
                flights.append(FlightOption(
                    airline=flight.get("airline", "Unknown Airline"),
                    departure_time=flight.get("departure_time", "TBD"),
                    arrival_time=flight.get("arrival_time", "TBD"),
                    duration=flight.get("duration", "N/A"),
                    price=float(flight.get("price", 0)),
                    stops=int(flight.get("stops", 0)),
                ))
            except (ValueError, TypeError) as e:
                logger.warning(f"Error parsing flight data: {e}")

        # Parse hotels from AI response
        hotels = []
        for hotel in research_data.get("hotels", []):
            try:
                hotels.append(HotelOption(
                    name=hotel.get("name", "Unknown Hotel"),
                    rating=float(hotel.get("rating", 0)),
                    price_per_night=float(hotel.get("price_per_night", 0)),
                    location=hotel.get("location", "N/A"),
                    amenities=hotel.get("amenities", []),
                ))
            except (ValueError, TypeError) as e:
                logger.warning(f"Error parsing hotel data: {e}")

        # Parse budget breakdown
        budget_data = research_data.get("budget_breakdown", {})
        budget_breakdown = BudgetBreakdown(
            flights=float(budget_data.get("flights", 0)),
            accommodation=float(budget_data.get("accommodation", 0)),
            activities=float(budget_data.get("activities", 0)),
            food=float(budget_data.get("food", 0)),
            transport=float(budget_data.get("transport", 0)),
            total=float(budget_data.get("total", 0)),
        ) if budget_data else None

        return SearchResponse(
            destination=request.destination,
            dates={
                "start_date": request.start_date.isoformat(),
                "end_date": request.end_date.isoformat(),
            },
            travelers=request.travelers,
            budget=request.budget,
            flights=flights,
            hotels=hotels,
            activities=research_data.get("activities", []),
            budget_breakdown=budget_breakdown,
            recommendations=research_data.get("recommendations", "AI recommendations will appear here."),
            safety_tips=research_data.get("safety_tips"),
            sustainability_tips=research_data.get("sustainability_tips"),
            ai_provider=results.get("provider", settings.AI_PROVIDER),
            ai_model=results.get("model", "unknown"),
        )

    except ValueError as e:
        logger.error(f"Validation error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error searching travel options: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing search request: {str(e)}"
        )


@router.get("/destinations/popular")
async def get_popular_destinations():
    """
    Get list of popular travel destinations.
    """
    return {
        "destinations": [
            {"name": "Paris, France", "category": "Culture", "image": "/images/paris.jpg"},
            {"name": "Tokyo, Japan", "category": "Technology & Culture", "image": "/images/tokyo.jpg"},
            {"name": "Bali, Indonesia", "category": "Beach & Wellness", "image": "/images/bali.jpg"},
            {"name": "New York, USA", "category": "Urban", "image": "/images/newyork.jpg"},
            {"name": "Barcelona, Spain", "category": "Beach & Culture", "image": "/images/barcelona.jpg"},
            {"name": "Marrakech, Morocco", "category": "Culture & Adventure", "image": "/images/marrakech.jpg"},
            {"name": "Sydney, Australia", "category": "Beach & Urban", "image": "/images/sydney.jpg"},
            {"name": "Rome, Italy", "category": "History & Culture", "image": "/images/rome.jpg"},
        ]
    }


@router.get("/config")
async def get_search_config():
    """
    Get current AI configuration for the search endpoint.
    """
    return {
        "ai_provider": settings.AI_PROVIDER,
        "available_providers": ["openai", "anthropic", "gemini"],
        "model": {
            "openai": settings.OPENAI_MODEL,
            "anthropic": settings.ANTHROPIC_MODEL,
            "gemini": settings.GEMINI_MODEL,
        }.get(settings.AI_PROVIDER, "unknown"),
    }
