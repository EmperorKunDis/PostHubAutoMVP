"""
Social Post Generation Prompt for Gemini AI.

Generates platform-specific social media posts based on topics and personas,
with support for multiple languages (Czech, English, German, Polish).
Handles platform character limits and language verbosity adjustments.
"""

from typing import Optional

from . import get_language_instruction

# Platform character limits (standard limits)
# Note: German typically requires 15-20% more characters, so we adjust limits
PLATFORM_LIMITS = {
    "linkedin": {
        "base_limit": 3000,  # LinkedIn post limit
        "recommended": 1500,  # Recommended for engagement
    },
    "twitter": {
        "base_limit": 280,  # Twitter character limit
        "recommended": 280,
    },
    "facebook": {
        "base_limit": 63206,  # Facebook post limit
        "recommended": 500,  # Recommended for engagement
    },
    "instagram": {
        "base_limit": 2200,  # Instagram caption limit
        "recommended": 500,  # Recommended for engagement
    },
}

# Language verbosity multipliers (relative to English)
# German is typically 15-20% longer, adjust character budgets accordingly
LANGUAGE_VERBOSITY = {
    "cs": 1.0,   # Czech - similar to English
    "en": 1.0,   # English - baseline
    "de": 0.85,  # German - reduce budget by 15% to account for verbosity
    "pl": 0.95,  # Polish - slightly more verbose
}


def get_platform_limit(platform: str, language: str = "cs") -> int:
    """
    Get adjusted character limit for a platform based on language verbosity.

    Args:
        platform: Social media platform (linkedin, twitter, facebook, instagram)
        language: Language code for verbosity adjustment

    Returns:
        Adjusted character limit
    """
    platform_config = PLATFORM_LIMITS.get(platform.lower(), PLATFORM_LIMITS["linkedin"])
    base_limit = platform_config["recommended"]
    verbosity_multiplier = LANGUAGE_VERBOSITY.get(language, 1.0)
    return int(base_limit * verbosity_multiplier)


def get_social_generation_prompt(
    topic_data: dict,
    persona_data: dict,
    platform: str,
    company_data: Optional[dict] = None,
    language: str = "cs",
    post_count: int = 3,
) -> str:
    """
    Generate comprehensive prompt for social post generation.

    Args:
        topic_data: Topic data dictionary (title, description, keywords, etc.)
        persona_data: Persona data dictionary for brand voice consistency
        platform: Target social media platform (linkedin, twitter, facebook, instagram)
        company_data: Optional company/DNA data dictionary
        language: Language for content generation (cs/en/de/pl)
        post_count: Number of post variations to generate

    Returns:
        Prompt string for Gemini AI
    """
    # Get language instruction
    language_instruction = get_language_instruction(language)

    # Get platform-specific character limit
    char_limit = get_platform_limit(platform, language)
    platform_config = PLATFORM_LIMITS.get(platform.lower(), PLATFORM_LIMITS["linkedin"])

    # Extract topic info
    topic_title = topic_data.get("title", "")
    topic_description = topic_data.get("description", "")
    topic_keywords = topic_data.get("keywords", [])
    content_angle = topic_data.get("content_angle", "")

    # Build persona section for brand voice consistency
    persona_section = ""
    if persona_data:
        persona_name = persona_data.get("name", "Author")
        persona_archetype = persona_data.get("archetype", "creator")
        vocabulary_level = persona_data.get("vocabulary_level", "professional")
        formality_level = persona_data.get("formality_level", 50)
        humor_level = persona_data.get("humor_level", 50)
        emoji_usage = persona_data.get("emoji_usage", "moderate")
        emoji_frequency = persona_data.get("emoji_frequency", 3)
        hashtag_style = persona_data.get("hashtag_style", "minimal")
        catchphrases = persona_data.get("catchphrases", [])
        opening_hooks = persona_data.get("opening_hooks", [])
        sign_offs = persona_data.get("sign_offs", [])
        cta_style = persona_data.get("cta_style", "soft")

        persona_section = f"""
AUTHOR PERSONA (Brand Voice):
- Name: {persona_name}
- Archetype: {persona_archetype}
- Vocabulary: {vocabulary_level}
- Formality: {"Formal" if formality_level < 40 else "Casual" if formality_level > 60 else "Balanced"}
- Humor: {"Serious" if humor_level < 30 else "Witty" if humor_level > 70 else "Light"}
- Emoji Usage: {emoji_usage} (frequency: {emoji_frequency}/10)
- Hashtag Style: {hashtag_style}
- CTA Style: {cta_style}
- Catchphrases: {', '.join(catchphrases[:3]) if catchphrases else 'None'}
- Opening Hooks: {', '.join(opening_hooks[:3]) if opening_hooks else 'None'}
- Sign-offs: {', '.join(sign_offs[:3]) if sign_offs else 'None'}

VOICE CONSISTENCY RULES:
1. Embody this persona's voice completely
2. Match their emoji usage and frequency
3. Use their hashtag style preference
4. Incorporate opening hooks and sign-offs naturally
5. Apply their CTA style for engagement
"""

    # Build company section if provided
    company_section = ""
    if company_data:
        company_name = company_data.get("name", "")
        mission = company_data.get("mission", "")
        values = company_data.get("values", [])

        if company_name or mission:
            company_section = f"""
COMPANY CONTEXT:
- Company: {company_name}
- Mission: {mission}
- Values: {", ".join(values[:3]) if values else "Not specified"}
"""

    # Platform-specific guidelines
    platform_guidelines = _get_platform_guidelines(platform)

    # Build keywords section
    keywords_str = ", ".join(topic_keywords) if topic_keywords else "Not specified"

    return f"""You are a world-class social media content creator crafting {post_count} engaging posts for {platform.upper()}.

TOPIC:
- Title: {topic_title}
- Description: {topic_description}
- Keywords: {keywords_str}
- Content Angle: {content_angle if content_angle else "Engaging and valuable"}
{company_section}{persona_section}
LANGUAGE REQUIREMENT:
{language_instruction}

PLATFORM: {platform.upper()}
- Character Limit: {platform_config["base_limit"]} (aim for ~{char_limit} for optimal engagement)
- Recommended Length: {char_limit} characters (adjusted for language verbosity)
{platform_guidelines}

CONTENT REQUIREMENTS:
1. Create {post_count} UNIQUE post variations on this topic
2. Each post should have a different angle/approach
3. Stay within {char_limit} characters per post (including emojis and hashtags)
4. Include appropriate hashtags based on persona style
5. Add a clear call-to-action (matching persona's CTA style)
6. Optimize for platform-specific engagement patterns

Return ONLY a valid JSON array with {post_count} posts:

[
  {{
    "content": "Full post content with emojis and formatting",
    "hashtags": ["hashtag1", "hashtag2", "hashtag3"],
    "character_count": 245,
    "post_type": "thought_leadership",
    "engagement_hook": "Question to audience",
    "call_to_action": "CTA text"
  }}
]

POST TYPE OPTIONS:
- thought_leadership: Share expertise and insights
- storytelling: Personal or company story
- educational: How-to or tips
- engagement: Question or poll-style
- promotional: Product/service focused
- curated: Commenting on industry news

CONTENT QUALITY RULES:
1. Write original, scroll-stopping content
2. Lead with a strong hook in the first line
3. Use line breaks for readability
4. Include specific, actionable value
5. End with engagement driver (question, CTA)
6. Balance professional and personable tone

IMPORTANT:
- All content MUST be in the specified language ({language_instruction.split()[4]})
- Use native expressions - do NOT translate literally
- Hashtags should be relevant and in the target language where appropriate
- Respect the character limit strictly
- Each post variation should feel distinctly different

Return ONLY the JSON array, no explanations.
"""


def _get_platform_guidelines(platform: str) -> str:
    """
    Get platform-specific content guidelines.

    Args:
        platform: Social media platform name

    Returns:
        Platform guidelines string
    """
    guidelines = {
        "linkedin": """
LINKEDIN BEST PRACTICES:
- Start with a hook in the first 2 lines (shown before "see more")
- Use professional yet personable tone
- Include industry-specific insights
- Add 3-5 relevant hashtags at the end
- Use line breaks for easy scanning
- End with a question or invitation to engage
""",
        "twitter": """
TWITTER/X BEST PRACTICES:
- Be concise and punchy - every character counts
- Use 1-2 relevant hashtags maximum
- Create thread potential for complex topics
- Engage with trending conversations when relevant
- Use emojis sparingly for emphasis
""",
        "facebook": """
FACEBOOK BEST PRACTICES:
- Lead with emotion or curiosity
- Longer form content performs well
- Encourage sharing and tagging
- Use questions to drive comments
- Include clear calls-to-action
- 1-3 hashtags maximum
""",
        "instagram": """
INSTAGRAM BEST PRACTICES:
- Hook in first line (before truncation)
- Use line breaks and emojis liberally
- Include 5-10 relevant hashtags
- Mix popular and niche hashtags
- End with strong CTA or question
- Consider carousel format mentions
""",
    }
    return guidelines.get(platform.lower(), guidelines["linkedin"])


def parse_social_generation_response(response_text: str) -> list:
    """
    Parse the social post generation response from Gemini.

    Args:
        response_text: Raw response from Gemini

    Returns:
        List of social post dictionaries
    """
    import json
    import logging
    import re

    logger = logging.getLogger(__name__)

    if not response_text:
        logger.error("Empty response text received for social post parsing")
        return []

    # Clean up response
    text = response_text.strip()
    logger.info(f"Parsing social post response, length: {len(text)}")

    # Remove markdown code blocks
    text = re.sub(r"```json\s*", "", text)
    text = re.sub(r"```\s*", "", text)

    # Try to find JSON array
    start = text.find("[")
    end = text.rfind("]") + 1

    if start >= 0 and end > start:
        json_str = text[start:end]
        logger.info(f"Found JSON array from {start} to {end}, length: {len(json_str)}")

        # Clean up common JSON issues
        json_str = re.sub(r",\s*}", "}", json_str)
        json_str = re.sub(r",\s*]", "]", json_str)

        try:
            result = json.loads(json_str)
            logger.info(f"Successfully parsed {len(result)} social posts from JSON")
            return result
        except json.JSONDecodeError as e:
            logger.error(f"JSON parse error: {e}")
            logger.error(f"JSON string preview: {json_str[:500]}...")
            return []

    logger.error(f"Could not find JSON array in response. Preview: {text[:500]}...")
    return []


def normalize_social_post_data(post: dict, platform: str = "linkedin") -> dict:
    """
    Normalize social post data for consistency.

    Args:
        post: Raw social post dictionary from AI response
        platform: Target platform for limit validation

    Returns:
        Normalized social post dictionary
    """
    content = post.get("content", "")
    hashtags = post.get("hashtags", [])

    # Ensure hashtags have # prefix
    normalized_hashtags = []
    for tag in hashtags[:10]:  # Limit to 10 hashtags
        if isinstance(tag, str):
            tag = tag.strip()
            if not tag.startswith("#"):
                tag = f"#{tag}"
            normalized_hashtags.append(tag)

    # Calculate actual character count
    actual_char_count = len(content)

    return {
        "content": content,
        "hashtags": normalized_hashtags,
        "character_count": actual_char_count,
        "post_type": post.get("post_type", "thought_leadership"),
        "engagement_hook": post.get("engagement_hook", ""),
        "call_to_action": post.get("call_to_action", ""),
        "platform": platform,
    }


def validate_post_length(post: dict, platform: str, language: str = "cs") -> dict:
    """
    Validate and flag posts that exceed platform limits.

    Args:
        post: Social post dictionary
        platform: Target platform
        language: Language code for verbosity-adjusted limits

    Returns:
        Post dictionary with validation metadata
    """
    platform_config = PLATFORM_LIMITS.get(platform.lower(), PLATFORM_LIMITS["linkedin"])
    base_limit = platform_config["base_limit"]
    recommended_limit = get_platform_limit(platform, language)

    content_length = len(post.get("content", ""))

    post["validation"] = {
        "within_limit": content_length <= base_limit,
        "within_recommended": content_length <= recommended_limit,
        "character_count": content_length,
        "base_limit": base_limit,
        "recommended_limit": recommended_limit,
    }

    return post
