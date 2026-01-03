"""
AI Prompts for PostHub.

Comprehensive prompts for company intelligence, persona generation,
topic generation, and blog post generation.
"""

# Supported language codes mapped to their full names and instructions
# NOTE: This must be defined BEFORE importing modules that depend on it
SUPPORTED_LANGUAGES = {
    "cs": "Czech",
    "en": "English",
    "de": "German",
    "pl": "Polish",
}


def get_language_instruction(language: str = "cs") -> str:
    """
    Get language instruction for AI prompts.

    This utility function generates a language instruction string that can be
    included in AI prompts to ensure content is generated in the specified language.

    Args:
        language: ISO 639-1 language code (cs, en, de, pl). Defaults to 'cs' (Czech).

    Returns:
        Language instruction string for AI prompts.

    Raises:
        ValueError: If language code is not supported.

    Example:
        >>> get_language_instruction('cs')
        'Generate all content in Czech language. Use native Czech expressions and idioms.'
        >>> get_language_instruction('de')
        'Generate all content in German language. Use native German expressions and idioms.'
    """
    if language not in SUPPORTED_LANGUAGES:
        supported = ", ".join(SUPPORTED_LANGUAGES.keys())
        raise ValueError(
            f"Unsupported language code: '{language}'. Supported languages: {supported}"
        )

    language_name = SUPPORTED_LANGUAGES[language]
    return f"Generate all content in {language_name} language. Use native {language_name} expressions and idioms."


# Import modules that depend on get_language_instruction AFTER it's defined
from .company_intelligence import (
    flatten_company_intelligence,
    get_company_intelligence_prompt,
    parse_company_intelligence_response,
)
from .persona_generation import (
    JUNG_ARCHETYPES,
    MBTI_TYPES,
    flatten_persona_data,
    get_persona_generation_prompt,
    parse_persona_generation_response,
)
from .topic_generation import (
    get_topic_generation_prompt,
    normalize_topic_data,
    parse_topic_generation_response,
)
from .blogpost_generation import (
    build_blogpost_content,
    get_blogpost_generation_prompt,
    normalize_blogpost_data,
    parse_blogpost_generation_response,
)
from .social_generation import (
    get_social_generation_prompt,
    parse_social_generation_response,
    normalize_social_post_data,
    validate_post_length,
    get_platform_limit,
    PLATFORM_LIMITS,
    LANGUAGE_VERBOSITY,
)


__all__ = [
    # Company Intelligence
    "get_company_intelligence_prompt",
    "parse_company_intelligence_response",
    "flatten_company_intelligence",
    # Persona Generation
    "get_persona_generation_prompt",
    "parse_persona_generation_response",
    "flatten_persona_data",
    "JUNG_ARCHETYPES",
    "MBTI_TYPES",
    # Topic Generation
    "get_topic_generation_prompt",
    "parse_topic_generation_response",
    "normalize_topic_data",
    # Blog Post Generation
    "get_blogpost_generation_prompt",
    "parse_blogpost_generation_response",
    "normalize_blogpost_data",
    "build_blogpost_content",
    # Language Utilities
    "get_language_instruction",
    "SUPPORTED_LANGUAGES",
    # Social Post Generation
    "get_social_generation_prompt",
    "parse_social_generation_response",
    "normalize_social_post_data",
    "validate_post_length",
    "get_platform_limit",
    "PLATFORM_LIMITS",
    "LANGUAGE_VERBOSITY",
]
