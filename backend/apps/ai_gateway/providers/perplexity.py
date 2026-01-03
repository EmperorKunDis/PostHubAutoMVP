"""
Perplexity AI provider.

Uses Perplexity API for web research and real-time information retrieval.
Best for company DNA scraping and market research.
"""

import logging

from django.conf import settings

import httpx

from apps.ai_gateway.providers.base import AIProvider, AIProviderError, AIRateLimitError, AITimeoutError

logger = logging.getLogger(__name__)


class PerplexityProvider(AIProvider):
    """
    Perplexity AI provider for web research.

    Uses Perplexity's online models that can search the web
    for real-time information.
    """

    provider_name = "perplexity"
    BASE_URL = "https://api.perplexity.ai"

    def __init__(self, model_name: str = None):
        """
        Initialize Perplexity provider.

        Args:
            model_name: Optional model name override
        """
        self.api_key = getattr(settings, "PERPLEXITY_API_KEY", None)
        if not self.api_key:
            raise AIProviderError("PERPLEXITY_API_KEY not configured in settings", provider=self.provider_name)

        # Use sonar-pro model for web search capability (latest API)
        self.model_name = model_name or "sonar-pro"

    def generate_text(
        self, prompt: str, temperature: float = 0.2, max_tokens: int = 4096, timeout: float = 60.0, **kwargs
    ) -> str:
        """
        Generate text using Perplexity with web search.

        Args:
            prompt: The input prompt
            temperature: Creativity level
            max_tokens: Maximum output tokens
            timeout: Request timeout in seconds
            **kwargs: Additional options

        Returns:
            Generated text with real-time web info

        Raises:
            AIProviderError: On generation failure
        """
        try:
            with httpx.Client(timeout=timeout) as client:
                response = client.post(
                    f"{self.BASE_URL}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json",
                    },
                    json={
                        "model": self.model_name,
                        "messages": [{"role": "user", "content": prompt}],
                        "temperature": temperature,
                        "max_tokens": max_tokens,
                    },
                )

                if response.status_code == 429:
                    raise AIRateLimitError("Perplexity rate limit exceeded", provider=self.provider_name)

                response.raise_for_status()

                data = response.json()
                content = data.get("choices", [{}])[0].get("message", {}).get("content", "")

                if not content:
                    raise AIProviderError("Perplexity returned empty response", provider=self.provider_name)

                return content

        except httpx.TimeoutException as e:
            raise AITimeoutError(
                f"Perplexity request timed out after {timeout}s", provider=self.provider_name, original_error=e
            )
        except httpx.HTTPStatusError as e:
            logger.error(f"Perplexity HTTP error: {e}")
            raise AIProviderError(
                f"Perplexity HTTP error: {e.response.status_code}", provider=self.provider_name, original_error=e
            )
        except Exception as e:
            if isinstance(e, (AIProviderError, AIRateLimitError, AITimeoutError)):
                raise
            logger.error(f"Perplexity error: {e}")
            raise AIProviderError(f"Perplexity error: {str(e)}", provider=self.provider_name, original_error=e)

    def generate_json(
        self, prompt: str, schema: dict, temperature: float = 0.1, max_tokens: int = 4096, **kwargs
    ) -> dict:
        """
        Generate structured JSON using Perplexity.

        Args:
            prompt: The input prompt
            schema: Expected JSON schema
            temperature: Creativity level (lower for consistent JSON)
            max_tokens: Maximum output tokens
            **kwargs: Additional options

        Returns:
            Generated JSON as dictionary

        Raises:
            AIProviderError: On generation failure
            AIInvalidResponseError: If response cannot be parsed
        """
        json_prompt = self._build_json_prompt(prompt, schema)

        response = self.generate_text(json_prompt, temperature=temperature, max_tokens=max_tokens, **kwargs)

        return self._extract_json_from_response(response)

    def research(self, query: str, context: str = None, timeout: float = 90.0, **kwargs) -> str:
        """
        Perform web research on a topic.

        Convenience method specifically for research tasks.

        Args:
            query: Research query
            context: Optional context to guide research
            timeout: Request timeout (longer for research)
            **kwargs: Additional options

        Returns:
            Research results as text
        """
        prompt = query
        if context:
            prompt = f"Context: {context}\n\nResearch task: {query}"

        return self.generate_text(prompt, temperature=0.2, timeout=timeout, **kwargs)
