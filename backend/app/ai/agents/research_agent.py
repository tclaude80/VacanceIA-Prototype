from typing import Any, Dict, List
from datetime import datetime, timezone
import logging

from app.ai.agents.base_agent import BaseAgent

logger = logging.getLogger(__name__)


class ResearchAgent(BaseAgent):
    """Agent specialized in researching travel options."""

    def get_system_prompt(self) -> str:
        return """You are an expert travel research assistant. Your role is to:

1. Research and compare travel options (flights, hotels, activities)
2. Analyze prices, reviews, and availability
3. Consider user preferences and constraints
4. Provide comprehensive, unbiased recommendations
5. Explain your reasoning clearly

Always prioritize:
- Accuracy of information
- User safety and security
- Value for money
- Sustainable and ethical travel options

IMPORTANT: You MUST respond with valid JSON only. No additional text before or after the JSON.

Response format:
{
    "flights": [
        {
            "airline": "string",
            "departure_time": "ISO datetime",
            "arrival_time": "ISO datetime",
            "duration": "string (e.g., '12h 30m')",
            "price": number,
            "stops": number
        }
    ],
    "hotels": [
        {
            "name": "string",
            "rating": number (1-5),
            "price_per_night": number,
            "location": "string",
            "amenities": ["string"]
        }
    ],
    "activities": ["string"],
    "transportation_tips": "string",
    "budget_breakdown": {
        "flights": number,
        "accommodation": number,
        "activities": number,
        "food": number,
        "transport": number,
        "total": number
    },
    "safety_tips": "string",
    "sustainability_tips": "string",
    "recommendations": "string"
}"""

    async def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Research travel options based on user criteria.

        Args:
            input_data: Dict containing:
                - destination: str
                - dates: Dict[start_date, end_date]
                - budget: float
                - preferences: List[str]
                - travelers: int

        Returns:
            Dict containing research results
        """
        if not self.validate_input(input_data):
            raise ValueError("Invalid input data")

        # Extract input
        destination = input_data.get("destination")
        dates = input_data.get("dates")
        budget = input_data.get("budget")
        preferences = input_data.get("preferences", [])
        travelers = input_data.get("travelers", 1)

        # Create research prompt
        user_message = f"""Research travel options for the following trip:

Destination: {destination}
Travel Dates: {dates['start_date']} to {dates['end_date']}
Total Budget: ${budget} USD
Number of Travelers: {travelers}
Preferences: {', '.join(preferences) if preferences else 'None specified'}

Please provide realistic flight options, hotel recommendations, activities, and a complete budget breakdown.
Consider the total budget is for ALL travelers combined.

Respond with JSON only."""

        # Generate response
        logger.info(f"Researching travel options for {destination}")
        response = await self._generate_response(user_message)

        # Parse JSON response
        parsed_data = self.parse_json_response(response)

        # Structure results
        results = {
            "destination": destination,
            "dates": dates,
            "budget": budget,
            "travelers": travelers,
            "research_data": parsed_data,
            "raw_response": response if "raw_response" in parsed_data else None,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "provider": self.provider,
            "model": self.model,
        }

        return self.sanitize_output(results)

    def validate_input(self, input_data: Dict[str, Any]) -> bool:
        """Validate research input data."""
        required_fields = ["destination", "dates", "budget"]
        if not all(field in input_data for field in required_fields):
            return False

        # Validate dates structure
        dates = input_data.get("dates", {})
        if not dates.get("start_date") or not dates.get("end_date"):
            return False

        # Validate budget is positive
        budget = input_data.get("budget", 0)
        if budget <= 0:
            return False

        return True
