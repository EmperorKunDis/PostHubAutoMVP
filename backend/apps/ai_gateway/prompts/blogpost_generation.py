"""
Blog Post Generation Prompt for Gemini AI.

Generates comprehensive blog posts based on topics and personas,
with support for multiple languages (Czech, English, German, Polish).
"""

from typing import Optional

from . import get_language_instruction


def get_blogpost_generation_prompt(
    topic_data: dict,
    persona_data: dict,
    company_data: Optional[dict] = None,
    word_count: int = 1500,
    language: str = "cs",
) -> str:
    """
    Generate comprehensive prompt for blog post generation.

    Args:
        topic_data: Topic data dictionary (title, description, keywords, etc.)
        persona_data: Persona data dictionary for brand voice consistency
        company_data: Optional company/DNA data dictionary
        word_count: Target word count for the blog post
        language: Language for content generation (cs/en/de/pl)

    Returns:
        Prompt string for Gemini AI
    """
    # Extract topic info
    topic_title = topic_data.get("title", "")
    topic_description = topic_data.get("description", "")
    topic_keywords = topic_data.get("keywords", [])
    content_angle = topic_data.get("content_angle", "")
    target_audience_segment = topic_data.get("target_audience_segment", "")

    # Get language instruction
    language_instruction = get_language_instruction(language)

    # Build persona section for brand voice consistency
    persona_section = ""
    if persona_data:
        persona_name = persona_data.get("name", "Author")
        persona_archetype = persona_data.get("archetype", "creator")
        expertise_topics = persona_data.get("expertise_topics", [])
        vocabulary_level = persona_data.get("vocabulary_level", "professional")
        sentence_style = persona_data.get("sentence_style", "mixed")
        formality_level = persona_data.get("formality_level", 50)
        humor_level = persona_data.get("humor_level", 50)
        catchphrases = persona_data.get("catchphrases", [])
        opening_hooks = persona_data.get("opening_hooks", [])
        sign_offs = persona_data.get("sign_offs", [])
        content_angles = persona_data.get("content_angles", [])
        teaching_style = persona_data.get("teaching_style", "")

        persona_section = f"""
AUTHOR PERSONA (Brand Voice):
- Name: {persona_name}
- Archetype: {persona_archetype}
- Expertise: {', '.join(expertise_topics) if expertise_topics else 'General'}
- Vocabulary: {vocabulary_level}
- Sentence Style: {sentence_style}
- Formality: {"Formal" if formality_level < 40 else "Casual" if formality_level > 60 else "Balanced"}
- Humor Level: {"Serious" if humor_level < 30 else "Witty" if humor_level > 70 else "Light"}
- Teaching Style: {teaching_style}
- Catchphrases: {', '.join(catchphrases) if catchphrases else 'None specified'}
- Opening Hooks: {', '.join(opening_hooks) if opening_hooks else 'None specified'}
- Sign-offs: {', '.join(sign_offs) if sign_offs else 'None specified'}
- Content Angles: {', '.join(content_angles) if content_angles else 'Varied'}

VOICE CONSISTENCY RULES:
1. Write as if you ARE this persona - embody their voice completely
2. Use their vocabulary level and sentence style throughout
3. Incorporate their catchphrases naturally (1-2 times max)
4. Match their formality and humor levels
5. Apply their teaching style to educational content
"""

    # Build company section if provided
    company_section = ""
    if company_data:
        company_name = company_data.get("name", "")
        mission = company_data.get("mission", "")
        values = company_data.get("values", [])
        target_audience = company_data.get("target_audience", "")

        if company_name or mission or values:
            company_section = f"""
COMPANY CONTEXT:
- Company: {company_name}
- Mission: {mission}
- Values: {", ".join(values) if values else "Not specified"}
- Target Audience: {target_audience}
"""

    # Build keywords section
    keywords_str = ", ".join(topic_keywords) if topic_keywords else "Not specified"

    return f"""You are a world-class content writer creating a comprehensive blog post on the following topic.

TOPIC:
- Title: {topic_title}
- Description: {topic_description}
- Keywords: {keywords_str}
- Content Angle: {content_angle if content_angle else "Informative and engaging"}
- Target Audience: {target_audience_segment if target_audience_segment else "General audience"}
{company_section}{persona_section}
LANGUAGE REQUIREMENT:
{language_instruction}

BLOG POST REQUIREMENTS:
1. Write approximately {word_count} words
2. Create a compelling, SEO-optimized title
3. Write an engaging introduction that hooks the reader
4. Structure content with clear headings (H2, H3)
5. Include practical, actionable insights
6. Use the specified keywords naturally throughout
7. End with a strong conclusion and call-to-action
8. Maintain consistent brand voice throughout

Return ONLY a valid JSON object with these fields:

{{
  "title": "SEO-optimized blog post title in the specified language",
  "slug": "url-friendly-slug-in-english",
  "meta_description": "150-160 character meta description for SEO",
  "introduction": "Engaging opening paragraph that hooks the reader",
  "sections": [
    {{
      "heading": "Section heading (H2)",
      "content": "Section content with rich formatting",
      "subsections": [
        {{
          "heading": "Subsection heading (H3)",
          "content": "Subsection content"
        }}
      ]
    }}
  ],
  "conclusion": "Strong concluding paragraph with key takeaways",
  "call_to_action": "Compelling call-to-action for the reader",
  "keywords_used": ["keyword1", "keyword2", "keyword3"],
  "estimated_read_time": 7
}}

CONTENT QUALITY RULES:
1. Write original, valuable content - no fluff or filler
2. Use specific examples and data where applicable
3. Break up long paragraphs for readability
4. Include transition sentences between sections
5. Optimize for featured snippets where appropriate
6. Balance depth with accessibility

IMPORTANT:
- All content MUST be in the specified language
- Use natural, native expressions - do NOT translate literally
- Keywords should be naturally integrated for SEO
- Maintain the persona's voice and style throughout
- The slug should remain in English/ASCII for URL compatibility

Return ONLY the JSON object, no explanations.
"""


def parse_blogpost_generation_response(response_text: str) -> dict:
    """
    Parse the blog post generation response from Gemini.

    Args:
        response_text: Raw response from Gemini

    Returns:
        Blog post dictionary
    """
    import json
    import logging
    import re

    logger = logging.getLogger(__name__)

    if not response_text:
        logger.error("Empty response text received for blog post parsing")
        return {}

    # Clean up response
    text = response_text.strip()
    logger.info(f"Parsing blog post response, length: {len(text)}")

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
            logger.info("Successfully parsed blog post from JSON")
            return result
        except json.JSONDecodeError as e:
            logger.error(f"JSON parse error: {e}")
            logger.error(f"JSON string preview: {json_str[:500]}...")
            return {}

    logger.error(f"Could not find JSON object in response. Preview: {text[:500]}...")
    return {}


def normalize_blogpost_data(blogpost: dict) -> dict:
    """
    Normalize blog post data for consistency.

    Args:
        blogpost: Raw blog post dictionary from AI response

    Returns:
        Normalized blog post dictionary
    """
    # Process sections
    sections = blogpost.get("sections", [])
    normalized_sections = []
    for section in sections:
        normalized_section = {
            "heading": section.get("heading", ""),
            "content": section.get("content", ""),
            "subsections": [],
        }
        for subsection in section.get("subsections", []):
            normalized_section["subsections"].append({
                "heading": subsection.get("heading", ""),
                "content": subsection.get("content", ""),
            })
        normalized_sections.append(normalized_section)

    return {
        "title": blogpost.get("title", "Untitled Blog Post"),
        "slug": blogpost.get("slug", ""),
        "meta_description": blogpost.get("meta_description", "")[:160],
        "introduction": blogpost.get("introduction", ""),
        "sections": normalized_sections,
        "conclusion": blogpost.get("conclusion", ""),
        "call_to_action": blogpost.get("call_to_action", ""),
        "keywords_used": blogpost.get("keywords_used", [])[:10],
        "estimated_read_time": blogpost.get("estimated_read_time", 5),
    }


def build_blogpost_content(blogpost_data: dict) -> str:
    """
    Build full blog post content from structured data.

    Combines introduction, sections, and conclusion into
    a formatted blog post string with proper headings.

    Args:
        blogpost_data: Normalized blog post dictionary

    Returns:
        Formatted blog post content as string
    """
    parts = []

    # Introduction
    if blogpost_data.get("introduction"):
        parts.append(blogpost_data["introduction"])
        parts.append("")

    # Sections
    for section in blogpost_data.get("sections", []):
        if section.get("heading"):
            parts.append(f"## {section['heading']}")
            parts.append("")
        if section.get("content"):
            parts.append(section["content"])
            parts.append("")

        # Subsections
        for subsection in section.get("subsections", []):
            if subsection.get("heading"):
                parts.append(f"### {subsection['heading']}")
                parts.append("")
            if subsection.get("content"):
                parts.append(subsection["content"])
                parts.append("")

    # Conclusion
    if blogpost_data.get("conclusion"):
        parts.append("## Conclusion")
        parts.append("")
        parts.append(blogpost_data["conclusion"])
        parts.append("")

    # Call to action
    if blogpost_data.get("call_to_action"):
        parts.append("---")
        parts.append("")
        parts.append(blogpost_data["call_to_action"])

    return "\n".join(parts)
