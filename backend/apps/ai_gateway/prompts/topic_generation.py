"""
Topic Generation Prompt for Gemini AI.

Generates content topics for personas based on company DNA,
with support for multiple languages (Czech, English, German, Polish).
"""

from typing import Optional

from . import get_language_instruction


def get_topic_generation_prompt(
    company_name: str,
    industry: str,
    dna_data: dict,
    persona_data: Optional[dict] = None,
    month: str = "",
    count: int = 4,
    language: str = "cs",
) -> str:
    """
    Generate comprehensive prompt for topic generation.

    Args:
        company_name: Name of the company
        industry: Company industry
        dna_data: CompanyDNA data dictionary
        persona_data: Optional persona data dictionary
        month: Target month (e.g., "January 2025")
        count: Number of topics to generate
        language: Language for content generation (cs/en/de/pl)

    Returns:
        Prompt string for Gemini AI
    """
    # Extract relevant DNA info
    mission = dna_data.get("mission", "")
    values = dna_data.get("values", [])
    target_audience = dna_data.get("target_audience", "")
    content_themes = dna_data.get("content_themes", [])
    tone_formal = dna_data.get("tone_formal_casual", 50)
    tone_playful = dna_data.get("tone_serious_playful", 50)

    # Get language instruction
    language_instruction = get_language_instruction(language)

    # Build persona section if provided
    persona_section = ""
    if persona_data:
        persona_section = f"""
PERSONA (Author):
- Name: {persona_data.get('name', 'Author')}
- Archetype: {persona_data.get('archetype', 'creator')}
- Expertise: {', '.join(persona_data.get('expertise_topics', []))}
- Writing Style: {persona_data.get('vocabulary_level', 'professional')}, {persona_data.get('sentence_style', 'mixed')}
- Content Angles: {', '.join(persona_data.get('content_angles', []))}
"""

    # Build month section if provided
    month_section = f"for {month}" if month else ""
    timely_requirement = f"""
6. Be timely for {month}
7. Include seasonal/timely angles where appropriate""" if month else ""

    return f"""You are a world-class content strategist creating {count} unique content topics {month_section} for "{company_name}" in the {industry} industry.

COMPANY CONTEXT:
- Company: {company_name}
- Industry: {industry}
- Mission: {mission}
- Values: {", ".join(values) if values else "Not specified"}
- Target Audience: {target_audience}
- Content Themes: {", ".join(content_themes) if content_themes else "General industry topics"}
- Tone: {"Formal" if tone_formal < 40 else "Casual" if tone_formal > 60 else "Balanced"}, {"Serious" if tone_playful < 40 else "Playful" if tone_playful > 60 else "Balanced"}
{persona_section}
LANGUAGE REQUIREMENT:
{language_instruction}

REQUIREMENTS:
1. Create {count} UNIQUE and engaging content topics
2. Be relevant to the company's industry and target audience
3. Match the company's content themes and values
4. Have strong SEO potential with clear keywords
5. Provide value to the target audience{timely_requirement}

Return ONLY a valid JSON object with a "topics" array. Each topic must have ALL these fields:

{{
  "topics": [
    {{
      "title": "Compelling topic title in the specified language",
      "description": "2-3 sentence description explaining the topic and its value",
      "keywords": ["keyword1", "keyword2", "keyword3"],
      "target_audience_segment": "Specific audience segment this topic appeals to",
      "content_angle": "Unique approach or perspective for this topic",
      "estimated_word_count": 1500
    }}
  ]
}}

DIVERSITY RULES:
1. Each topic should target a different aspect of the company's expertise
2. Mix educational, inspirational, and practical content types
3. Vary the content angles (how-to, case study, opinion, trends, etc.)
4. Consider different stages of the customer journey
5. Balance evergreen topics with trending/timely ones

IMPORTANT:
- All topic titles and descriptions MUST be in the specified language
- Use natural, native expressions in the target language
- Keywords should be in the target language for SEO purposes
- Do NOT translate English idioms literally - use native equivalents

Return ONLY the JSON object, no explanations.
"""


def parse_topic_generation_response(response_text: str) -> list:
    """
    Parse the topic generation response from Gemini.

    Args:
        response_text: Raw response from Gemini

    Returns:
        List of topic dictionaries
    """
    import json
    import logging
    import re

    logger = logging.getLogger(__name__)

    if not response_text:
        logger.error("Empty response text received for topic parsing")
        return []

    # Clean up response
    text = response_text.strip()
    logger.info(f"Parsing topic response, length: {len(text)}")

    # Remove markdown code blocks
    text = re.sub(r"```json\s*", "", text)
    text = re.sub(r"```\s*", "", text)

    # Try to find JSON object
    start = text.find("{")
    end = text.rfind("}") + 1

    if start >= 0 and end > start:
        json_str = text[start:end]
        logger.info(f"Found JSON object from {start} to {end}, length: {len(json_str)}")

        # Clean up common JSON issues
        json_str = re.sub(r",\s*}", "}", json_str)
        json_str = re.sub(r",\s*]", "]", json_str)

        try:
            result = json.loads(json_str)
            topics = result.get("topics", [])
            logger.info(f"Successfully parsed {len(topics)} topics from JSON")
            return topics
        except json.JSONDecodeError as e:
            logger.error(f"JSON parse error: {e}")
            logger.error(f"JSON string preview: {json_str[:500]}...")
            return []

    logger.error(f"Could not find JSON object in response. Preview: {text[:500]}...")
    return []


def normalize_topic_data(topic: dict) -> dict:
    """
    Normalize topic data for consistency.

    Args:
        topic: Raw topic dictionary from AI response

    Returns:
        Normalized topic dictionary
    """
    return {
        "title": topic.get("title", "Untitled Topic"),
        "description": topic.get("description", ""),
        "keywords": topic.get("keywords", [])[:10],
        "target_audience_segment": topic.get("target_audience_segment", ""),
        "content_angle": topic.get("content_angle", ""),
        "estimated_word_count": topic.get("estimated_word_count", 1500),
    }
