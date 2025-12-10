from typing import Any, Dict, List
from datetime import datetime, timezone
import logging

from app.ai.agents.base_agent import BaseAgent

logger = logging.getLogger(__name__)


class ItineraryAgent(BaseAgent):
    """Agent specialized in creating personalized travel itineraries."""

    def get_system_prompt(self) -> str:
        return """You are an expert travel itinerary planner. Your role is to:

1. Create detailed, day-by-day travel itineraries
2. Balance activities, rest, and travel time
3. Optimize routes and timing
4. Consider user preferences and energy levels
5. Include practical tips and local insights

Always ensure:
- Realistic timing and logistics
- Mix of popular and off-the-beaten-path experiences
- Flexibility for spontaneous changes
- Cultural sensitivity and respect
- Accessibility considerations

IMPORTANT: You MUST respond with valid JSON only. No additional text before or after the JSON.

Response format:
{
    "overview": "Brief trip overview string",
    "daily_plans": [
        {
            "day": 1,
            "theme": "Day theme string",
            "morning": "Morning activities with times",
            "lunch": "Lunch recommendation with location",
            "afternoon": "Afternoon activities with times",
            "evening": "Evening activities",
            "dinner": "Dinner recommendation with location",
            "accommodation": "Where to stay",
            "estimated_cost": number,
            "tips": "Practical tips for the day"
        }
    ],
    "total_estimated_cost": number,
    "packing_suggestions": ["item1", "item2"],
    "cultural_notes": "Important cultural information",
    "emergency_contacts": "Local emergency numbers and embassy info"
}"""

    async def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate a personalized travel itinerary.

        Args:
            input_data: Dict containing:
                - destination: str
                - duration: int (days)
                - interests: List[str]
                - pace: str (relaxed/moderate/packed)
                - special_requirements: List[str]

        Returns:
            Dict containing the complete itinerary
        """
        if not self.validate_input(input_data):
            raise ValueError("Invalid input data")

        destination = input_data.get("destination")
        duration = input_data.get("duration")
        interests = input_data.get("interests", [])
        pace = input_data.get("pace", "moderate")
        special_requirements = input_data.get("special_requirements", [])

        pace_description = {
            "relaxed": "leisurely pace with plenty of rest time, 2-3 activities per day maximum",
            "moderate": "balanced pace with a good mix of activities and downtime, 3-4 activities per day",
            "packed": "intensive pace maximizing experiences, 5+ activities per day"
        }

        user_message = f"""Create a detailed {duration}-day itinerary for {destination}.

Traveler Profile:
- Interests: {', '.join(interests) if interests else 'General sightseeing'}
- Preferred Pace: {pace} ({pace_description.get(pace, pace_description['moderate'])})
- Special Requirements: {', '.join(special_requirements) if special_requirements else 'None'}

Create a complete day-by-day plan with specific recommendations for each time of day.
Include realistic timing, local restaurant names, and practical tips.

Respond with JSON only."""

        logger.info(f"Generating {duration}-day itinerary for {destination}")
        response = await self._generate_response(user_message)

        # Parse JSON response
        parsed_data = self.parse_json_response(response)

        results = {
            "destination": destination,
            "duration": duration,
            "interests": interests,
            "pace": pace,
            "special_requirements": special_requirements,
            "itinerary_data": parsed_data,
            "raw_response": response if "raw_response" in parsed_data else None,
            "generated_at": datetime.now(timezone.utc).isoformat(),
            "provider": self.provider,
            "model": self.model,
        }

        return self.sanitize_output(results)

    def validate_input(self, input_data: Dict[str, Any]) -> bool:
        """Validate itinerary input data."""
        required_fields = ["destination", "duration"]
        if not all(field in input_data for field in required_fields):
            return False

        # Validate duration
        duration = input_data.get("duration")
        if not isinstance(duration, int) or duration < 1 or duration > 30:
            return False

        # Validate pace if provided
        pace = input_data.get("pace", "moderate")
        if pace not in ["relaxed", "moderate", "packed"]:
            return False

        return True
