"""
Google Gemini AI provider.

Uses the new Google Gen AI SDK (google-genai) for text and JSON generation.
"""

import json
import logging
import re

from django.conf import settings

from apps.ai_gateway.providers.base import AIProvider, AIProviderError, AIRateLimitError, AITimeoutError

logger = logging.getLogger(__name__)


class GeminiProvider(AIProvider):
    """
    Google Gemini provider for text generation.

    Uses gemini-2.0-flash model by default for high-quality text generation.
    """

    provider_name = "gemini"

    def __init__(self, model_name: str = None):
        """
        Initialize Gemini provider.

        Args:
            model_name: Optional model name override (default: gemini-2.0-flash)
        """
        try:
            from google import genai
        except ImportError:
            raise AIProviderError(
                "google-genai package not installed. Run: pip install google-genai",
                provider=self.provider_name,
            )

        api_key = getattr(settings, "GEMINI_API_KEY", None)
        if not api_key:
            raise AIProviderError("GEMINI_API_KEY not configured in settings", provider=self.provider_name)

        self.client = genai.Client(api_key=api_key)
        self.model_name = model_name or "gemini-3-flash-preview"
        self._genai = genai

    def generate_text(self, prompt: str, temperature: float = 0.7, max_tokens: int = 4096, **kwargs) -> str:
        """
        Generate text using Gemini.

        Args:
            prompt: The input prompt
            temperature: Creativity level (0.0-1.0)
            max_tokens: Maximum output tokens
            **kwargs: Additional generation config

        Returns:
            Generated text

        Raises:
            AIProviderError: On generation failure
        """
        try:
            from google.genai import types

            config = types.GenerateContentConfig(
                temperature=temperature,
                max_output_tokens=max_tokens,
            )

            response = self.client.models.generate_content(
                model=self.model_name,
                contents=prompt,
                config=config,
            )

            if not response.text:
                raise AIProviderError("Gemini returned empty response", provider=self.provider_name)

            return response.text

        except Exception as e:
            error_str = str(e).lower()

            if "rate" in error_str or "quota" in error_str or "429" in str(e):
                raise AIRateLimitError(
                    f"Gemini rate limit exceeded: {str(e)}", provider=self.provider_name, original_error=e
                )
            elif "timeout" in error_str:
                raise AITimeoutError(
                    f"Gemini request timed out: {str(e)}", provider=self.provider_name, original_error=e
                )
            else:
                logger.error(f"Gemini generation error: {e}")
                raise AIProviderError(f"Gemini error: {str(e)}", provider=self.provider_name, original_error=e)

    def generate_json(
        self, prompt: str, schema: dict, temperature: float = 0.3, max_tokens: int = 4096, **kwargs
    ) -> dict:
        """
        Generate structured JSON using Gemini.

        Args:
            prompt: The input prompt
            schema: Expected JSON schema
            temperature: Creativity level (lower for more consistent JSON)
            max_tokens: Maximum output tokens
            **kwargs: Additional generation config

        Returns:
            Generated JSON as dictionary

        Raises:
            AIProviderError: On generation failure
            AIInvalidResponseError: If response cannot be parsed
        """
        json_prompt = self._build_json_prompt(prompt, schema)

        response = self.generate_text(json_prompt, temperature=temperature, max_tokens=max_tokens, **kwargs)

        return self._extract_json_from_response(response)

    def _build_json_prompt(self, prompt: str, schema: dict) -> str:
        """Build a prompt that requests JSON output."""
        schema_str = json.dumps(schema, indent=2)
        return f"""{prompt}

IMPORTANT: Respond with ONLY a valid JSON object matching this schema:
{schema_str}

Do not include any text before or after the JSON. Do not use markdown code blocks."""

    def _extract_json_from_response(self, response: str) -> dict:
        """Extract JSON from response text."""
        # Clean up response
        text = response.strip()

        # Remove markdown code blocks
        text = re.sub(r"```json\s*", "", text)
        text = re.sub(r"```\s*", "", text)

        # Find JSON object
        start = text.find("{")
        end = text.rfind("}") + 1

        if start >= 0 and end > start:
            json_str = text[start:end]

            # Clean up common JSON issues
            json_str = re.sub(r",\s*}", "}", json_str)
            json_str = re.sub(r",\s*]", "]", json_str)

            try:
                return json.loads(json_str)
            except json.JSONDecodeError as e:
                logger.warning(f"Failed to parse JSON: {e}")
                return {}

        return {}
