from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field
from typing import List, Optional
import logging

from app.ai.agents.itinerary_agent import ItineraryAgent
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)


class ItineraryRequest(BaseModel):
    destination: str = Field(..., description="Destination for the itinerary")
    duration: int = Field(..., ge=1, le=30, description="Trip duration in days")
    interests: List[str] = Field(
        default=[],
        description="Traveler interests (e.g., 'museums', 'hiking', 'food')"
    )
    pace: str = Field(
        default="moderate",
        description="Travel pace: 'relaxed', 'moderate', or 'packed'"
    )
    special_requirements: Optional[List[str]] = Field(
        default=[],
        description="Special requirements (e.g., 'wheelchair accessible', 'vegan')"
    )

    class Config:
        json_schema_extra = {
            "example": {
                "destination": "Kyoto, Japan",
                "duration": 5,
                "interests": ["temples", "gardens", "traditional cuisine"],
                "pace": "moderate",
                "special_requirements": ["vegetarian options"]
            }
        }


class DayPlan(BaseModel):
    day: int
    theme: Optional[str] = None
    morning: str
    lunch: str
    afternoon: str
    evening: str
    dinner: str
    accommodation: str
    estimated_cost: float
    tips: str


class ItineraryResponse(BaseModel):
    destination: str
    duration: int
    interests: List[str]
    pace: str
    daily_plans: List[DayPlan]
    total_estimated_cost: float
    overview: str
    packing_suggestions: Optional[List[str]] = None
    cultural_notes: Optional[str] = None
    emergency_contacts: Optional[str] = None
    ai_provider: str
    ai_model: str


@router.post("/generate", response_model=ItineraryResponse)
async def generate_itinerary(request: ItineraryRequest):
    """
    Generate a personalized travel itinerary using AI.

    This endpoint creates a detailed day-by-day itinerary based on
    user preferences, interests, and travel style.

    Supports multiple AI providers: OpenAI, Anthropic, and Google Gemini.
    Configure AI_PROVIDER in environment variables.
    """
    try:
        # Initialize itinerary agent (uses configured AI provider)
        itinerary_agent = ItineraryAgent(temperature=0.7)

        # Prepare input
        agent_input = {
            "destination": request.destination,
            "duration": request.duration,
            "interests": request.interests or [],
            "pace": request.pace,
            "special_requirements": request.special_requirements or [],
        }

        logger.info(f"Generating {request.duration}-day itinerary for {request.destination} using {settings.AI_PROVIDER}")

        # Generate itinerary
        results = await itinerary_agent.execute(agent_input)

        # Extract AI-generated data
        itinerary_data = results.get("itinerary_data", {})

        # Parse daily plans from AI response
        daily_plans = []
        ai_daily_plans = itinerary_data.get("daily_plans", [])

        for i, plan in enumerate(ai_daily_plans):
            try:
                daily_plans.append(DayPlan(
                    day=plan.get("day", i + 1),
                    theme=plan.get("theme"),
                    morning=plan.get("morning", "Morning activities"),
                    lunch=plan.get("lunch", "Lunch recommendation"),
                    afternoon=plan.get("afternoon", "Afternoon activities"),
                    evening=plan.get("evening", "Evening activities"),
                    dinner=plan.get("dinner", "Dinner recommendation"),
                    accommodation=plan.get("accommodation", "Accommodation"),
                    estimated_cost=float(plan.get("estimated_cost", 0)),
                    tips=plan.get("tips", ""),
                ))
            except (ValueError, TypeError) as e:
                logger.warning(f"Error parsing day plan {i + 1}: {e}")

        # If AI didn't return properly structured daily plans, create basic ones
        if not daily_plans:
            logger.warning("No valid daily plans from AI, creating placeholder")
            for i in range(request.duration):
                daily_plans.append(DayPlan(
                    day=i + 1,
                    theme=f"Day {i + 1} in {request.destination}",
                    morning="Morning exploration",
                    lunch="Local cuisine",
                    afternoon="Afternoon activities",
                    evening="Evening entertainment",
                    dinner="Dinner at local restaurant",
                    accommodation="Your hotel",
                    estimated_cost=100.0,
                    tips="Check the AI response for detailed recommendations.",
                ))

        # Calculate total cost
        total_cost = itinerary_data.get("total_estimated_cost", sum(p.estimated_cost for p in daily_plans))

        return ItineraryResponse(
            destination=request.destination,
            duration=request.duration,
            interests=request.interests or [],
            pace=request.pace,
            daily_plans=daily_plans,
            total_estimated_cost=float(total_cost),
            overview=itinerary_data.get("overview", f"Your {request.duration}-day adventure in {request.destination}"),
            packing_suggestions=itinerary_data.get("packing_suggestions"),
            cultural_notes=itinerary_data.get("cultural_notes"),
            emergency_contacts=itinerary_data.get("emergency_contacts"),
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
        logger.error(f"Error generating itinerary: {str(e)}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating itinerary: {str(e)}"
        )


@router.get("/templates")
async def get_itinerary_templates():
    """
    Get pre-built itinerary templates for popular destinations.
    """
    return {
        "templates": [
            {
                "id": 1,
                "destination": "Paris",
                "duration": 5,
                "theme": "Classic Parisian Experience",
                "highlights": ["Eiffel Tower", "Louvre", "Montmartre", "Seine River"],
            },
            {
                "id": 2,
                "destination": "Tokyo",
                "duration": 7,
                "theme": "Modern & Traditional Japan",
                "highlights": ["Shibuya", "Senso-ji Temple", "Tsukiji Market", "Akihabara"],
            },
            {
                "id": 3,
                "destination": "Rome",
                "duration": 4,
                "theme": "Ancient Wonders",
                "highlights": ["Colosseum", "Vatican", "Trevi Fountain", "Pantheon"],
            },
            {
                "id": 4,
                "destination": "Bali",
                "duration": 6,
                "theme": "Island Paradise & Culture",
                "highlights": ["Ubud Rice Terraces", "Temples", "Beaches", "Yoga Retreats"],
            },
        ]
    }


@router.get("/config")
async def get_itinerary_config():
    """
    Get current AI configuration for the itinerary endpoint.
    """
    return {
        "ai_provider": settings.AI_PROVIDER,
        "available_providers": ["openai", "anthropic", "gemini"],
        "model": {
            "openai": settings.OPENAI_MODEL,
            "anthropic": settings.ANTHROPIC_MODEL,
            "gemini": settings.GEMINI_MODEL,
        }.get(settings.AI_PROVIDER, "unknown"),
        "supported_paces": ["relaxed", "moderate", "packed"],
        "max_duration": 30,
    }
