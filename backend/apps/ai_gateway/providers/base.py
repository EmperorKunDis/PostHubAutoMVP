"""
Base AI provider class.

All AI providers must inherit from AIProvider and implement:
- generate_text: Generate text from a prompt
- generate_json: Generate structured JSON output
"""

import json
import logging
from abc import ABC, abstractmethod

logger = logging.getLogger(__name__)


class AIProviderError(Exception):
    """Base exception for AI provider errors."""

    def __init__(self, message: str, provider: str = None, original_error: Exception = None):
        self.message = message
        self.provider = provider
        self.original_error = original_error
        super().__init__(message)

    def to_dict(self) -> dict:
        """Convert error to dictionary for logging/storage."""
        return {
            "message": self.message,
            "provider": self.provider,
            "original_error": str(self.original_error) if self.original_error else None,
        }


class AIRateLimitError(AIProviderError):
    """Raised when rate limit is exceeded."""

    pass


class AITimeoutError(AIProviderError):
    """Raised when request times out."""

    pass


class AIInvalidResponseError(AIProviderError):
    """Raised when AI response is invalid or unparseable."""

    pass


class AIProvider(ABC):
    """
    Abstract base class for AI providers.

    All AI providers must implement:
    - generate_text: Raw text generation
    - generate_json: Structured JSON generation
    """

    provider_name: str = "base"

    @abstractmethod
    def generate_text(self, prompt: str, **kwargs) -> str:
        """
        Generate text from a prompt.

        Args:
            prompt: The input prompt
            **kwargs: Provider-specific options

        Returns:
            Generated text

        Raises:
            AIProviderError: On generation failure
        """
        pass

    @abstractmethod
    def generate_json(self, prompt: str, schema: dict, **kwargs) -> dict:
        """
        Generate structured JSON output.

        Args:
            prompt: The input prompt
            schema: Expected JSON schema
            **kwargs: Provider-specific options

        Returns:
            Generated JSON as dictionary

        Raises:
            AIProviderError: On generation failure
            AIInvalidResponseError: If response cannot be parsed as valid JSON
        """
        pass

    def _extract_json_from_response(self, response: str) -> dict:
        """
        Extract JSON from a text response.

        Handles cases where JSON is embedded in markdown code blocks
        or surrounded by other text.
        """
        # Try direct parsing first
        try:
            return json.loads(response.strip())
        except json.JSONDecodeError:
            pass

        # Try to extract JSON from markdown code block
        if "```json" in response:
            try:
                start = response.find("```json") + 7
                end = response.find("```", start)
                if end > start:
                    return json.loads(response[start:end].strip())
            except json.JSONDecodeError:
                pass

        # Try to extract JSON from generic code block
        if "```" in response:
            try:
                start = response.find("```") + 3
                # Skip language identifier if present
                newline = response.find("\n", start)
                if newline > start:
                    start = newline + 1
                end = response.find("```", start)
                if end > start:
                    return json.loads(response[start:end].strip())
            except json.JSONDecodeError:
                pass

        # Try to find JSON object boundaries
        try:
            start = response.find("{")
            end = response.rfind("}") + 1
            if start >= 0 and end > start:
                return json.loads(response[start:end])
        except json.JSONDecodeError:
            pass

        # Try to find JSON array boundaries
        try:
            start = response.find("[")
            end = response.rfind("]") + 1
            if start >= 0 and end > start:
                return json.loads(response[start:end])
        except json.JSONDecodeError:
            pass

        raise AIInvalidResponseError(
            f"Failed to parse JSON from response: {response[:200]}...", provider=self.provider_name
        )

    def _build_json_prompt(self, prompt: str, schema: dict) -> str:
        """Build a prompt that requests JSON output."""
        schema_str = json.dumps(schema, indent=2)
        return f"""{prompt}

IMPORTANT: Respond ONLY with valid JSON matching this schema:
{schema_str}

JSON response:"""
