from abc import ABC, abstractmethod
from typing import Any, Dict, Optional
import logging
import json
import re

from app.core.config import settings

logger = logging.getLogger(__name__)


class BaseAgent(ABC):
    """Base class for all AI agents supporting multiple AI providers."""

    def __init__(
        self,
        model: Optional[str] = None,
        temperature: float = 0.7,
        max_tokens: int = 2000,
    ):
        self.provider = settings.AI_PROVIDER
        self.temperature = temperature
        self.max_tokens = max_tokens

        # Set model based on provider if not specified
        if model:
            self.model = model
        else:
            self.model = self._get_default_model()

        self.client = None
        self._setup_client()

    def _get_default_model(self) -> str:
        """Get default model for the configured provider."""
        if self.provider == "openai":
            return settings.OPENAI_MODEL
        elif self.provider == "anthropic":
            return settings.ANTHROPIC_MODEL
        elif self.provider == "gemini":
            return settings.GEMINI_MODEL
        else:
            raise ValueError(f"Unsupported provider: {self.provider}")

    def _setup_client(self):
        """Initialize the AI client based on provider configuration."""
        try:
            if self.provider == "openai":
                self._setup_openai()
            elif self.provider == "anthropic":
                self._setup_anthropic()
            elif self.provider == "gemini":
                self._setup_gemini()
            else:
                raise ValueError(f"Unsupported AI provider: {self.provider}")

            logger.info(f"Initialized {self.provider} client with model {self.model}")
        except Exception as e:
            logger.error(f"Failed to initialize AI client: {str(e)}")
            raise

    def _setup_openai(self):
        """Setup OpenAI client."""
        try:
            from openai import AsyncOpenAI

            if not settings.OPENAI_API_KEY:
                raise ValueError("OPENAI_API_KEY is not configured")

            self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        except ImportError:
            raise ImportError("openai package not installed. Run: pip install openai")

    def _setup_anthropic(self):
        """Setup Anthropic client."""
        try:
            from anthropic import AsyncAnthropic

            if not settings.ANTHROPIC_API_KEY:
                raise ValueError("ANTHROPIC_API_KEY is not configured")

            self.client = AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
        except ImportError:
            raise ImportError("anthropic package not installed. Run: pip install anthropic")

    def _setup_gemini(self):
        """Setup Google Gemini client."""
        try:
            import google.generativeai as genai

            if not settings.GOOGLE_GEMINI_API_KEY:
                raise ValueError("GOOGLE_GEMINI_API_KEY is not configured")

            genai.configure(api_key=settings.GOOGLE_GEMINI_API_KEY)
            self.client = genai.GenerativeModel(self.model)
        except ImportError:
            raise ImportError("google-generativeai package not installed. Run: pip install google-generativeai")

    @abstractmethod
    def get_system_prompt(self) -> str:
        """Return the system prompt for this agent."""
        pass

    @abstractmethod
    async def execute(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute the agent's main task."""
        pass

    async def _generate_response(
        self,
        user_message: str,
        system_prompt: Optional[str] = None,
    ) -> str:
        """Generate a response from the AI provider."""
        if system_prompt is None:
            system_prompt = self.get_system_prompt()

        try:
            if self.provider == "openai":
                return await self._generate_openai(system_prompt, user_message)
            elif self.provider == "anthropic":
                return await self._generate_anthropic(system_prompt, user_message)
            elif self.provider == "gemini":
                return await self._generate_gemini(system_prompt, user_message)
            else:
                raise ValueError(f"Unsupported provider: {self.provider}")
        except Exception as e:
            logger.error(f"Error generating response with {self.provider}: {str(e)}")
            raise

    async def _generate_openai(self, system_prompt: str, user_message: str) -> str:
        """Generate response using OpenAI."""
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message},
            ],
            temperature=self.temperature,
            max_tokens=self.max_tokens,
        )
        return response.choices[0].message.content

    async def _generate_anthropic(self, system_prompt: str, user_message: str) -> str:
        """Generate response using Anthropic Claude."""
        response = await self.client.messages.create(
            model=self.model,
            max_tokens=self.max_tokens,
            system=system_prompt,
            messages=[
                {"role": "user", "content": user_message},
            ],
        )
        return response.content[0].text

    async def _generate_gemini(self, system_prompt: str, user_message: str) -> str:
        """Generate response using Google Gemini."""
        import asyncio

        # Combine system prompt and user message for Gemini
        full_prompt = f"{system_prompt}\n\n---\n\nUser Request:\n{user_message}"

        # Gemini's generate_content is synchronous, run in executor
        loop = asyncio.get_event_loop()
        response = await loop.run_in_executor(
            None,
            lambda: self.client.generate_content(
                full_prompt,
                generation_config={
                    "temperature": self.temperature,
                    "max_output_tokens": self.max_tokens,
                }
            )
        )
        return response.text

    def validate_input(self, input_data: Dict[str, Any]) -> bool:
        """Validate input data for the agent."""
        return True

    def sanitize_output(self, output: Dict[str, Any]) -> Dict[str, Any]:
        """Sanitize and format output data."""
        return output

    def parse_json_response(self, response: str) -> Dict[str, Any]:
        """Parse JSON from AI response, handling markdown code blocks."""
        # Try to extract JSON from code blocks
        json_match = re.search(r'```(?:json)?\s*([\s\S]*?)\s*```', response)
        if json_match:
            json_str = json_match.group(1)
        else:
            json_str = response

        try:
            return json.loads(json_str)
        except json.JSONDecodeError:
            logger.warning("Failed to parse JSON response, returning raw text")
            return {"raw_response": response}
