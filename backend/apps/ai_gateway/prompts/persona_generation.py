"""
Persona Generation Prompt for Gemini AI.

Comprehensive prompt that generates 6 diverse personas based on
company DNA, each with unique psychology, linguistics, and formatting.
"""

# Jung Archetypes for diversity
JUNG_ARCHETYPES = [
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
]

# MBTI types for diversity
MBTI_TYPES = [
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
]


def get_persona_generation_prompt(
    company_name: str,
    industry: str,
    dna_data: dict,
    count: int = 6,
    language: str = "cs",
) -> str:
    """
    Generate comprehensive prompt for persona generation.

    Args:
        company_name: Name of the company
        industry: Company industry
        dna_data: CompanyDNA data dictionary
        count: Number of personas to generate
        language: Language for names and content (cs/en)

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

    language_instruction = (
        "Generate Czech names and content in Czech language."
        if language == "cs"
        else "Generate English names and content in English."
    )

    return f"""You are a world-class brand strategist creating {count} unique personas for "{company_name}" in the {industry} industry.

COMPANY CONTEXT:
- Mission: {mission}
- Values: {", ".join(values) if values else "Not specified"}
- Target Audience: {target_audience}
- Content Themes: {", ".join(content_themes) if content_themes else "General industry topics"}
- Tone: {"Formal" if tone_formal < 40 else "Casual" if tone_formal > 60 else "Balanced"}, {"Serious" if tone_playful < 40 else "Playful" if tone_playful > 60 else "Balanced"}

REQUIREMENTS:
1. Create {count} UNIQUE personas with MAXIMUM diversity
2. Each persona MUST have a different Jung archetype
3. Each persona MUST have a different MBTI type
4. Mix of ages (25-55), genders, and backgrounds
5. Each persona has a distinct communication style
6. {language_instruction}

Return ONLY a valid JSON array with {count} personas. Each persona must have ALL these fields:

[
  {{
    "name": "Full Name",
    "nickname": "Casual nickname",
    "bio": "2-3 sentence biography",
    "avatar_url": "",

    "identity": {{
      "job_title_public": "Public job title",
      "job_title_internal": "Internal role",
      "age": 32,
      "gender": "female/male/non-binary",
      "location": "City, Country",
      "education_level": "Master's degree",
      "alma_mater": "University name",
      "years_experience": 8,
      "origin_story": "How they got into this field",
      "current_state": "Current life/career situation"
    }},

    "psychology": {{
      "archetype": "creator",
      "mbti": "ENFP",
      "enneagram_type": "7",
      "big_five_traits": {{
        "openness": 85,
        "conscientiousness": 70,
        "extraversion": 75,
        "agreeableness": 80,
        "neuroticism": 30
      }},
      "archetype_mix": {{
        "primary": "creator",
        "secondary": "explorer"
      }},
      "values": ["creativity", "authenticity", "growth"],
      "core_values": ["innovation", "connection", "impact"],
      "frustrations": ["bureaucracy", "dishonesty"],
      "pet_peeves": ["slow loading websites", "unclear communication"],
      "motivators": ["recognition", "creative freedom", "helping others"],
      "optimism_level": 8,
      "risk_tolerance": 7
    }},

    "writing_style": {{
      "vocabulary_level": "professional",
      "sentence_style": "mixed",
      "humor_level": 65,
      "formality_level": 40,
      "complexity_level": "Simple",
      "sentence_length_pref": "Mixed",
      "vocabulary_type": "Technical",
      "active_passive_ratio": 0.8,
      "perspective": "I/Me",
      "swear_words_frequency": 0,
      "buzzword_usage": 3,
      "metaphor_density": 6,
      "uses_rhetorical_questions": true,
      "uses_fillers": false,
      "humor_style": "Self-deprecating",
      "cultural_references": ["pop culture", "tech memes"],
      "catchphrases": ["Let's dive in!", "Here's the thing..."]
    }},

    "formatting": {{
      "signature_phrases": ["This changed everything", "Real talk:"],
      "emoji_usage": "moderate",
      "emoji_frequency": 5,
      "emoji_selection_logic": "Literal",
      "capitalization_style": "Standard",
      "punctuation_style": "Correct",
      "bullet_points_usage": "Only lists",
      "paragraph_structure": "Short blocks",
      "link_presentation": "Inline",
      "hashtag_style": "Minimal",
      "visual_hooks": ["arrows", "line breaks"]
    }},

    "expertise": {{
      "expertise_topics": ["topic1", "topic2", "topic3"],
      "content_angles": ["practical tips", "case studies"],
      "primary_niche": "Main specialty",
      "secondary_topics": ["related1", "related2"],
      "authority_level": "Expert",
      "knowledge_gaps": ["area they admit not knowing"],
      "contrarian_opinions": ["unpopular view they hold"],
      "favorite_tools": ["tool1", "tool2"],
      "teaching_style": "Step-by-step",
      "data_orientation": 6
    }},

    "social_behavior": {{
      "reply_style": "Thoughtful",
      "cta_style": "Soft",
      "praise_style": "Genuine and specific",
      "criticism_style": "Constructive with alternatives",
      "uses_engagement_baiting": false,
      "community_role": "Connector"
    }},

    "narrative": {{
      "story_structure": "Before/after",
      "emotional_arc": "Struggle to triumph",
      "focus_on": "People",
      "opening_hooks": ["Hot take:", "Nobody talks about this:"],
      "sign_offs": ["See you in the comments", "DM me for more"]
    }},

    "lifestyle": {{
      "work_habits": "Early bird",
      "hobbies": ["hobby1", "hobby2"],
      "favorite_media": ["podcast1", "book1"],
      "family_status_mentions": "Sometimes",
      "dietary_prefs": "",
      "travel_style": "Adventure seeker"
    }},

    "visual_style": "Clean and minimal",
    "color_palette": ["#hexcolor1", "#hexcolor2"],

    "ai_config": {{
      "ai_instruction_strength": "medium",
      "ai_consistency_check": true,
      "ai_hallucination_brake": "medium",
      "ai_reference_texts": [],
      "ai_do_not_say": ["avoid this phrase"]
    }}
  }}
]

DIVERSITY RULES:
1. Persona 1: Young professional (25-30), analytical, introverted archetype (Sage/Explorer)
2. Persona 2: Mid-career expert (35-40), charismatic, extroverted archetype (Hero/Magician)
3. Persona 3: Industry veteran (45-55), authoritative, leadership archetype (Ruler/Caregiver)
4. Persona 4: Creative innovator (28-35), artistic, creative archetype (Creator/Outlaw)
5. Persona 5: Community builder (30-40), empathetic, relational archetype (Lover/Everyman)
6. Persona 6: Fresh perspective (23-28), energetic, youthful archetype (Jester/Innocent)

Each persona MUST have completely different:
- Writing voice and style
- Content approach and angles
- Emotional tone and energy
- Format preferences
- Social engagement patterns

Return ONLY the JSON array, no explanations.
"""


def parse_persona_generation_response(response_text: str) -> list:
    """
    Parse the persona generation response from Gemini.

    Args:
        response_text: Raw response from Gemini

    Returns:
        List of persona dictionaries
    """
    import json
    import logging
    import re

    logger = logging.getLogger(__name__)

    if not response_text:
        logger.error("Empty response text received for persona parsing")
        return []

    # Clean up response
    text = response_text.strip()
    logger.info(f"Parsing persona response, length: {len(text)}")

    # Remove markdown code blocks
    text = re.sub(r"```json\s*", "", text)
    text = re.sub(r"```\s*", "", text)

    # Find JSON array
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
            logger.info(f"Successfully parsed {len(result)} personas from JSON")
            return result
        except json.JSONDecodeError as e:
            logger.error(f"JSON parse error: {e}")
            logger.error(f"JSON string preview: {json_str[:500]}...")
            return []

    logger.error(f"Could not find JSON array in response. Preview: {text[:500]}...")
    return []


def flatten_persona_data(persona: dict) -> dict:
    """
    Flatten nested persona data for Persona model.

    Args:
        persona: Nested dictionary from parse_persona_generation_response

    Returns:
        Flat dictionary ready for Persona.objects.create()
    """
    result = {
        "name": persona.get("name", ""),
        "nickname": persona.get("nickname", ""),
        "bio": persona.get("bio", ""),
        "avatar_url": persona.get("avatar_url", ""),
        "visual_style": persona.get("visual_style", ""),
        "color_palette": persona.get("color_palette", []),
    }

    # Identity
    if "identity" in persona:
        identity = persona["identity"]
        result.update(
            {
                "job_title_public": identity.get("job_title_public", ""),
                "job_title_internal": identity.get("job_title_internal", ""),
                "age": identity.get("age"),
                "gender": identity.get("gender", ""),
                "location": identity.get("location", ""),
                "education_level": identity.get("education_level", ""),
                "alma_mater": identity.get("alma_mater", ""),
                "years_experience": identity.get("years_experience"),
                "origin_story": identity.get("origin_story", ""),
                "current_state": identity.get("current_state", ""),
            }
        )

    # Psychology
    if "psychology" in persona:
        psych = persona["psychology"]
        result.update(
            {
                "archetype": psych.get("archetype", ""),
                "mbti": psych.get("mbti", ""),
                "enneagram_type": psych.get("enneagram_type", ""),
                "big_five_traits": psych.get("big_five_traits", {}),
                "archetype_mix": psych.get("archetype_mix", {}),
                "values": psych.get("values", []),
                "core_values": psych.get("core_values", []),
                "frustrations": psych.get("frustrations", []),
                "pet_peeves": psych.get("pet_peeves", []),
                "motivators": psych.get("motivators", []),
                "optimism_level": psych.get("optimism_level"),
                "risk_tolerance": psych.get("risk_tolerance"),
            }
        )

    # Writing Style
    if "writing_style" in persona:
        ws = persona["writing_style"]
        result.update(
            {
                "vocabulary_level": ws.get("vocabulary_level", ""),
                "sentence_style": ws.get("sentence_style", ""),
                "humor_level": ws.get("humor_level", 50),
                "formality_level": ws.get("formality_level", 50),
                "complexity_level": ws.get("complexity_level", ""),
                "sentence_length_pref": ws.get("sentence_length_pref", ""),
                "vocabulary_type": ws.get("vocabulary_type", ""),
                "active_passive_ratio": ws.get("active_passive_ratio"),
                "perspective": ws.get("perspective", ""),
                "swear_words_frequency": ws.get("swear_words_frequency"),
                "buzzword_usage": ws.get("buzzword_usage"),
                "metaphor_density": ws.get("metaphor_density"),
                "uses_rhetorical_questions": ws.get("uses_rhetorical_questions", False),
                "uses_fillers": ws.get("uses_fillers", False),
                "humor_style": ws.get("humor_style", ""),
                "cultural_references": ws.get("cultural_references", []),
                "catchphrases": ws.get("catchphrases", []),
            }
        )

    # Formatting
    if "formatting" in persona:
        fmt = persona["formatting"]
        result.update(
            {
                "signature_phrases": fmt.get("signature_phrases", []),
                "emoji_usage": fmt.get("emoji_usage", ""),
                "emoji_frequency": fmt.get("emoji_frequency"),
                "emoji_selection_logic": fmt.get("emoji_selection_logic", ""),
                "capitalization_style": fmt.get("capitalization_style", ""),
                "punctuation_style": fmt.get("punctuation_style", ""),
                "bullet_points_usage": fmt.get("bullet_points_usage", ""),
                "paragraph_structure": fmt.get("paragraph_structure", ""),
                "link_presentation": fmt.get("link_presentation", ""),
                "hashtag_style": fmt.get("hashtag_style", ""),
                "visual_hooks": fmt.get("visual_hooks", []),
            }
        )

    # Expertise
    if "expertise" in persona:
        exp = persona["expertise"]
        result.update(
            {
                "expertise_topics": exp.get("expertise_topics", []),
                "content_angles": exp.get("content_angles", []),
                "primary_niche": exp.get("primary_niche", ""),
                "secondary_topics": exp.get("secondary_topics", []),
                "authority_level": exp.get("authority_level", ""),
                "knowledge_gaps": exp.get("knowledge_gaps", []),
                "contrarian_opinions": exp.get("contrarian_opinions", []),
                "favorite_tools": exp.get("favorite_tools", []),
                "teaching_style": exp.get("teaching_style", ""),
                "data_orientation": exp.get("data_orientation"),
            }
        )

    # Social Behavior
    if "social_behavior" in persona:
        sb = persona["social_behavior"]
        result.update(
            {
                "reply_style": sb.get("reply_style", ""),
                "cta_style": sb.get("cta_style", ""),
                "praise_style": sb.get("praise_style", ""),
                "criticism_style": sb.get("criticism_style", ""),
                "uses_engagement_baiting": sb.get("uses_engagement_baiting", False),
                "community_role": sb.get("community_role", ""),
            }
        )

    # Narrative
    if "narrative" in persona:
        nar = persona["narrative"]
        result.update(
            {
                "story_structure": nar.get("story_structure", ""),
                "emotional_arc": nar.get("emotional_arc", ""),
                "focus_on": nar.get("focus_on", ""),
                "opening_hooks": nar.get("opening_hooks", []),
                "sign_offs": nar.get("sign_offs", []),
            }
        )

    # Lifestyle
    if "lifestyle" in persona:
        ls = persona["lifestyle"]
        result.update(
            {
                "work_habits": ls.get("work_habits", ""),
                "hobbies": ls.get("hobbies", []),
                "favorite_media": ls.get("favorite_media", []),
                "family_status_mentions": ls.get("family_status_mentions", ""),
                "dietary_prefs": ls.get("dietary_prefs", ""),
                "travel_style": ls.get("travel_style", ""),
            }
        )

    # AI Config
    if "ai_config" in persona:
        ai = persona["ai_config"]
        result.update(
            {
                "ai_instruction_strength": ai.get("ai_instruction_strength", "medium"),
                "ai_consistency_check": ai.get("ai_consistency_check", True),
                "ai_hallucination_brake": ai.get("ai_hallucination_brake", "medium"),
                "ai_reference_texts": ai.get("ai_reference_texts", []),
                "ai_do_not_say": ai.get("ai_do_not_say", []),
            }
        )

    return result
