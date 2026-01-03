"""
AI Gateway services for PostHub.

Business logic for AI generation operations:
- Company DNA scraping
- Persona generation
- Topic generation
- Blog post generation
- Social post transformation

CRITICAL: These services are called from Celery tasks, NEVER directly from views!
"""

import logging

from apps.ai_gateway.prompts import (
    flatten_company_intelligence,
    flatten_persona_data,
    get_company_intelligence_prompt,
    get_persona_generation_prompt,
    parse_company_intelligence_response,
    parse_persona_generation_response,
)
from apps.ai_gateway.providers.base import AIProvider
from apps.ai_gateway.providers.gemini import GeminiProvider
from apps.ai_gateway.providers.perplexity import PerplexityProvider

logger = logging.getLogger(__name__)


# =============================================================================
# PROVIDER FACTORIES
# =============================================================================


def get_text_provider() -> AIProvider:
    """Get the default text generation provider (Gemini)."""
    return GeminiProvider()


def get_research_provider() -> AIProvider:
    """Get the web research provider (Perplexity)."""
    return PerplexityProvider()


# =============================================================================
# COMPANY DNA SCRAPING
# =============================================================================


def scrape_company_dna(*, website: str, company_name: str, industry: str = "") -> dict:
    """
    Scrape comprehensive company information using Perplexity web search.

    Uses the comprehensive company intelligence prompt to gather:
    - Brand identity (logo, colors, fonts, tagline)
    - Business facts (founded year, size, markets)
    - Social media intelligence (engagement, hashtags)
    - SEO data (keywords, meta tags)
    - Reputation (reviews, awards)
    - Audience detail (demographics, interests)
    - Product info (flagship product, pricing)
    - Content DNA (tone, themes)

    Args:
        website: Company website URL
        company_name: Company name
        industry: Known industry (optional)

    Returns:
        Dictionary with flattened company DNA data ready for model update

    Raises:
        AIProviderError: On scraping failure
    """
    provider = get_research_provider()

    # Generate comprehensive prompt
    prompt = get_company_intelligence_prompt(
        company_name=company_name,
        website=website,
        industry=industry,
    )

    # Get raw response from Perplexity
    response = provider.generate_text(prompt)

    # Parse and flatten the response
    parsed_data = parse_company_intelligence_response(response)
    result = flatten_company_intelligence(parsed_data)

    # Ensure critical fields have defaults
    defaults = {
        "mission": "",
        "vision": "",
        "values": [],
        "target_audience": "",
        "audience_pain_points": [],
        "audience_desires": [],
        "usp": "",
        "tone_formal_casual": 50,
        "tone_serious_playful": 50,
        "tone_respectful_irreverent": 50,
        "tone_matter_of_fact_enthusiastic": 50,
        "content_themes": [],
        "competitors": [],
    }

    for key, default in defaults.items():
        if key not in result or result[key] is None:
            result[key] = default

    # Normalize tone values (0-100 scale)
    tone_keys = [
        "tone_formal_casual",
        "tone_serious_playful",
        "tone_respectful_irreverent",
        "tone_matter_of_fact_enthusiastic",
    ]
    for tone_key in tone_keys:
        try:
            result[tone_key] = max(0, min(100, int(result.get(tone_key, 50))))
        except (ValueError, TypeError):
            result[tone_key] = 50

    return result


# =============================================================================
# PERSONA GENERATION
# =============================================================================


def generate_personas(
    *,
    company_dna: dict,
    count: int = 6,
    language: str = "cs",
) -> list[dict]:
    """
    Generate diverse personas based on company DNA.

    Uses the comprehensive persona generation prompt to create personas with:
    - Deep psychology (Jung archetype, MBTI, Big Five, Enneagram)
    - Extended identity (age, gender, education, origin story)
    - Linguistics (vocabulary, sentence style, perspective)
    - Formatting preferences (emoji, capitalization, paragraph structure)
    - Expertise (primary niche, teaching style, contrarian opinions)
    - Social behavior (reply style, CTA style, community role)
    - Narrative style (story structure, emotional arc, hooks)
    - Lifestyle (work habits, hobbies, favorite media)
    - AI configuration (instruction strength, hallucination brake)

    Args:
        company_dna: Dictionary with company DNA data
        count: Number of personas to generate (default: 6)
        language: Language for names and content (cs/en)

    Returns:
        List of flattened persona dictionaries ready for model creation

    Raises:
        AIProviderError: On generation failure
    """
    provider = get_text_provider()

    # Generate comprehensive prompt
    prompt = get_persona_generation_prompt(
        company_name=company_dna.get("name", "Unknown Company"),
        industry=company_dna.get("industry", "General"),
        dna_data=company_dna,
        count=count,
        language=language,
    )

    # Get raw response from Gemini
    logger.info(f"Generating personas with prompt length: {len(prompt)}")
    response = provider.generate_text(prompt, max_tokens=8192)
    logger.info(f"Got response from Gemini, length: {len(response) if response else 0}")

    # Parse the response
    personas_raw = parse_persona_generation_response(response)
    logger.info(f"Parsed {len(personas_raw)} personas from response")

    # Validate archetypes and MBTI
    valid_archetypes = {
        "innocent",
        "everyman",
        "hero",
        "outlaw",
        "explorer",
        "creator",
        "ruler",
        "magician",
        "lover",
        "caregiver",
        "jester",
        "sage",
    }

    valid_mbti = {
        "INTJ",
        "INTP",
        "ENTJ",
        "ENTP",
        "INFJ",
        "INFP",
        "ENFJ",
        "ENFP",
        "ISTJ",
        "ISFJ",
        "ESTJ",
        "ESFJ",
        "ISTP",
        "ISFP",
        "ESTP",
        "ESFP",
    }

    normalized_personas = []
    logger.info(f"Starting to normalize {len(personas_raw)} personas")
    for i, persona_raw in enumerate(personas_raw):
        # Flatten the nested persona data
        logger.info(f"Flattening persona {i}: {persona_raw.get('name', 'NO NAME')}")
        persona = flatten_persona_data(persona_raw)
        logger.info(f"Flattened persona {i}, archetype: {persona.get('archetype')}, mbti: {persona.get('mbti')}")

        # Validate and normalize archetype
        archetype = str(persona.get("archetype", "")).lower()
        if archetype not in valid_archetypes:
            archetype = "creator"
        persona["archetype"] = archetype

        # Validate and normalize MBTI
        mbti = str(persona.get("mbti", "")).upper()
        if mbti not in valid_mbti:
            mbti = "ENFJ"
        persona["mbti"] = mbti

        # Normalize numeric levels (0-100 scale)
        numeric_fields = ["formality_level", "humor_level", "optimism_level", "risk_tolerance"]
        for field in numeric_fields:
            try:
                persona[field] = max(0, min(100, int(persona.get(field, 50))))
            except (ValueError, TypeError):
                persona[field] = 50

        # Normalize 0-10 scale fields
        scale_10_fields = [
            "swear_words_frequency",
            "buzzword_usage",
            "metaphor_density",
            "emoji_frequency",
            "data_orientation",
        ]
        for field in scale_10_fields:
            try:
                persona[field] = max(0, min(10, int(persona.get(field, 5))))
            except (ValueError, TypeError):
                persona[field] = 5

        # Ensure name is set
        if not persona.get("name"):
            persona["name"] = f"Persona {i + 1}"

        # Truncate list fields to reasonable limits
        list_limits = {
            "values": 5,
            "core_values": 5,
            "frustrations": 5,
            "pet_peeves": 5,
            "motivators": 5,
            "expertise_topics": 5,
            "content_angles": 5,
            "secondary_topics": 5,
            "knowledge_gaps": 3,
            "contrarian_opinions": 3,
            "favorite_tools": 5,
            "signature_phrases": 5,
            "catchphrases": 5,
            "cultural_references": 5,
            "visual_hooks": 5,
            "opening_hooks": 5,
            "sign_offs": 5,
            "hobbies": 5,
            "favorite_media": 5,
            "color_palette": 5,
            "ai_reference_texts": 3,
            "ai_do_not_say": 5,
        }
        for field, limit in list_limits.items():
            if field in persona and isinstance(persona[field], list):
                persona[field] = persona[field][:limit]

        normalized_personas.append(persona)

    return normalized_personas


# =============================================================================
# TOPIC GENERATION
# =============================================================================


def generate_topics(*, company_dna: dict, persona: dict, month: str, count: int = 4) -> list[dict]:
    """
    Generate content topics for a specific month and persona.

    Args:
        company_dna: Dictionary with company DNA data
        persona: Dictionary with persona data
        month: Target month (e.g., "January 2025")
        count: Number of topics to generate

    Returns:
        List of topic dictionaries

    Raises:
        AIProviderError: On generation failure
    """
    provider = get_text_provider()

    prompt = f"""Create {count} content topics for {month}.

PERSONA (Author):
- Name: {persona.get('name', 'Author')}
- Archetype: {persona.get('archetype', 'creator')}
- Expertise: {', '.join(persona.get('expertise_topics', []))}
- Writing Style: {persona.get('vocabulary_level', 'professional')}, {persona.get('sentence_style', 'mixed')}
- Content Angles: {', '.join(persona.get('content_angles', []))}

COMPANY:
- Industry: {company_dna.get('industry', 'General')}
- Target Audience: {company_dna.get('target_audience', 'General audience')}
- Values: {', '.join(company_dna.get('values', []))}
- Content Themes: {', '.join(company_dna.get('content_themes', []))}

Requirements for each topic:
1. Be relevant to the company's industry
2. Match the persona's expertise and angle
3. Be timely for {month}
4. Have good SEO potential
5. Provide value to the target audience
6. Be unique and engaging

Include seasonal/timely angles where appropriate.
"""

    schema = {
        "topics": [
            {
                "title": "string - Topic title",
                "description": "string - 2-3 sentence description",
                "keywords": ["string - SEO keyword"],
                "target_audience_segment": "string - Specific audience segment",
                "content_angle": "string - Approach to the topic",
                "estimated_word_count": "number - Suggested blog post length",
            }
        ]
    }

    result = provider.generate_json(prompt, schema)
    topics = result.get("topics", [])

    # Normalize topics
    normalized_topics = []
    for t in topics:
        normalized_topics.append(
            {
                "title": t.get("title", "Untitled Topic"),
                "description": t.get("description", ""),
                "keywords": t.get("keywords", [])[:10],
                "target_audience_segment": t.get("target_audience_segment", ""),
                "content_angle": t.get("content_angle", ""),
                "estimated_word_count": t.get("estimated_word_count", 1500),
            }
        )

    return normalized_topics


# =============================================================================
# BLOG POST GENERATION
# =============================================================================


def generate_blogpost(*, topic: dict, persona: dict, company_dna: dict) -> dict:
    """
    Generate a blog post based on topic, persona, and company DNA.

    Args:
        topic: Dictionary with topic data
        persona: Dictionary with persona data
        company_dna: Dictionary with company DNA data

    Returns:
        Dictionary with blog post content

    Raises:
        AIProviderError: On generation failure
    """
    provider = get_text_provider()

    prompt = f"""Write a comprehensive blog post on this topic:

TOPIC:
- Title: {topic.get('title', 'Blog Post')}
- Description: {topic.get('description', '')}
- Keywords: {', '.join(topic.get('keywords', []))}
- Target Audience: {topic.get('target_audience_segment', 'General')}

AUTHOR (Persona):
- Name: {persona.get('name', 'Author')}
- Bio: {persona.get('bio', '')}
- Archetype: {persona.get('archetype', 'creator')}
- Expertise: {', '.join(persona.get('expertise_topics', []))}
- Writing Style:
  - Vocabulary: {persona.get('vocabulary_level', 'professional')}
  - Sentences: {persona.get('sentence_style', 'mixed')}
  - Formality: {persona.get('formality_level', 50)}/100
  - Humor: {persona.get('humor_level', 50)}/100
- Signature Phrases: {', '.join(persona.get('signature_phrases', [])[:3])}

COMPANY VOICE:
- Industry: {company_dna.get('industry', 'General')}
- Mission: {company_dna.get('mission', '')}
- Values: {', '.join(company_dna.get('values', []))}
- Tone: {'Casual' if company_dna.get('tone_formal_casual', 50) > 50 else 'Formal'}

REQUIREMENTS:
1. Length: 1500-2500 words
2. Match the persona's unique writing style
3. Include introduction, main sections with headings, and conclusion
4. SEO optimized with natural keyword usage
5. Provide valuable, actionable insights
6. Use the persona's signature phrases naturally
7. Write in markdown format

The blog post should feel like it was genuinely written by this persona.
"""

    schema = {
        "title": "string - Engaging blog post title",
        "content": "string - Full blog post in markdown format",
        "excerpt": "string - 150 character summary",
        "meta_title": "string - SEO title (max 60 chars)",
        "meta_description": "string - SEO description (max 160 chars)",
        "keywords": ["string - SEO keyword"],
        "featured_image_prompt": "string - Prompt for generating a featured image",
    }

    result = provider.generate_json(prompt, schema, max_tokens=8192)

    # Ensure defaults
    defaults = {
        "title": topic.get("title", "Blog Post"),
        "content": "",
        "excerpt": "",
        "meta_title": "",
        "meta_description": "",
        "keywords": topic.get("keywords", []),
        "featured_image_prompt": "",
    }

    for key, default in defaults.items():
        if key not in result or not result[key]:
            result[key] = default

    # Truncate SEO fields if too long
    if len(result.get("meta_title", "")) > 60:
        result["meta_title"] = result["meta_title"][:57] + "..."
    if len(result.get("meta_description", "")) > 160:
        result["meta_description"] = result["meta_description"][:157] + "..."
    if len(result.get("excerpt", "")) > 150:
        result["excerpt"] = result["excerpt"][:147] + "..."

    return result


# =============================================================================
# SOCIAL POST TRANSFORMATION
# =============================================================================


def generate_social_posts(*, blog_post: dict, persona: dict, company_dna: dict, platforms: list[str]) -> list[dict]:
    """
    Transform a blog post into platform-specific social posts.

    Args:
        blog_post: Dictionary with blog post data
        persona: Dictionary with persona data
        company_dna: Dictionary with company DNA data
        platforms: List of target platforms

    Returns:
        List of social post dictionaries

    Raises:
        AIProviderError: On generation failure
    """
    provider = get_text_provider()

    from apps.core.constants import get_ai_target_length

    prompt = f"""Transform this blog post into social media posts.

BLOG POST:
- Title: {blog_post.get('title', '')}
- Excerpt: {blog_post.get('excerpt', '')}
- Key points from content: {blog_post.get('content', '')[:1000]}...

AUTHOR (Persona):
- Name: {persona.get('name', 'Author')}
- Emoji usage: {persona.get('emoji_usage', 'minimal')}
- Signature phrases: {', '.join(persona.get('signature_phrases', [])[:3])}

COMPANY:
- Hashtags: {', '.join(company_dna.get('hashtags', []))}
- Tone: {'Casual' if company_dna.get('tone_formal_casual', 50) > 50 else 'Formal'}

Create posts for these platforms: {', '.join(platforms)}

Platform requirements:
- Twitter/X: Max 280 chars, punchy, conversational
- Facebook: Max 500 chars, engaging, can be longer
- Instagram: Max 2200 chars, visual-first, many hashtags OK
- LinkedIn: Max 700 chars, professional, industry insights
- TikTok: Max 300 chars, trendy, hook-focused

Each post should:
1. Stand alone (not depend on the blog post being read)
2. Match the persona's voice
3. Include appropriate hashtags
4. Have a clear call-to-action
"""

    platform_schema = [
        {
            "platform": "string - Platform name (lowercase)",
            "content": "string - Post content (within character limit)",
            "hashtags": ["string - Hashtag without #"],
            "call_to_action": "string - CTA text",
            "image_prompt": "string - Prompt for generating accompanying image",
        }
    ]

    schema = {"posts": platform_schema}

    result = provider.generate_json(prompt, schema)
    posts = result.get("posts", [])

    # Normalize and validate posts
    normalized_posts = []
    for post in posts:
        platform = post.get("platform", "").lower()
        if platform not in platforms:
            continue

        content = post.get("content", "")
        max_chars = get_ai_target_length(platform)

        # Truncate if too long
        if len(content) > max_chars:
            content = content[: max_chars - 3] + "..."

        normalized_posts.append(
            {
                "platform": platform,
                "content": content,
                "hashtags": post.get("hashtags", [])[:15],
                "call_to_action": post.get("call_to_action", ""),
                "image_prompt": post.get("image_prompt", ""),
                "character_count": len(content),
            }
        )

    return normalized_posts
