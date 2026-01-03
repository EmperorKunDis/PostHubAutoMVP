"""
Persona services for PostHub.

Business logic for persona management.
"""

from django.db import transaction
from django.utils import timezone

from apps.companies.models import Company
from apps.core.exceptions import SubscriptionLimitException

from .models import Persona, PersonaStatus


def persona_create(
    *,
    company: Company,
    name: str,
    bio: str = "",
    # Identity
    nickname: str = "",
    job_title_public: str = "",
    job_title_internal: str = "",
    age: int | None = None,
    gender: str = "",
    location: str = "",
    education_level: str = "",
    alma_mater: str = "",
    years_experience: int | None = None,
    origin_story: str = "",
    current_state: str = "",
    # Psychology
    archetype: str = "",
    mbti: str = "",
    values: list[str] | None = None,
    frustrations: list[str] | None = None,
    enneagram_type: str = "",
    big_five_traits: dict | None = None,
    archetype_mix: dict | None = None,
    core_values: list[str] | None = None,
    pet_peeves: list[str] | None = None,
    motivators: list[str] | None = None,
    optimism_level: int | None = None,
    risk_tolerance: int | None = None,
    # Writing Style
    vocabulary_level: str = "",
    sentence_style: str = "",
    humor_level: int = 50,
    formality_level: int = 50,
    # Linguistics
    complexity_level: str = "",
    sentence_length_pref: str = "",
    vocabulary_type: str = "",
    active_passive_ratio: float | None = None,
    perspective: str = "",
    swear_words_frequency: int | None = None,
    buzzword_usage: int | None = None,
    metaphor_density: int | None = None,
    uses_rhetorical_questions: bool = False,
    uses_fillers: bool = False,
    humor_style: str = "",
    cultural_references: list[str] | None = None,
    catchphrases: list[str] | None = None,
    # Signature Phrases
    signature_phrases: list[str] | None = None,
    emoji_usage: str = "",
    # Formatting
    emoji_frequency: int | None = None,
    emoji_selection_logic: str = "",
    capitalization_style: str = "",
    punctuation_style: str = "",
    bullet_points_usage: str = "",
    paragraph_structure: str = "",
    link_presentation: str = "",
    hashtag_style: str = "",
    visual_hooks: list[str] | None = None,
    # Visual Style
    visual_style: str = "",
    color_palette: list[str] | None = None,
    # Expertise
    expertise_topics: list[str] | None = None,
    content_angles: list[str] | None = None,
    primary_niche: str = "",
    secondary_topics: list[str] | None = None,
    authority_level: str = "",
    knowledge_gaps: list[str] | None = None,
    contrarian_opinions: list[str] | None = None,
    favorite_tools: list[str] | None = None,
    teaching_style: str = "",
    data_orientation: int | None = None,
    # Social Behavior
    reply_style: str = "",
    cta_style: str = "",
    praise_style: str = "",
    criticism_style: str = "",
    uses_engagement_baiting: bool = False,
    community_role: str = "",
    # Narrative
    story_structure: str = "",
    emotional_arc: str = "",
    focus_on: str = "",
    opening_hooks: list[str] | None = None,
    sign_offs: list[str] | None = None,
    # Lifestyle
    work_habits: str = "",
    hobbies: list[str] | None = None,
    favorite_media: list[str] | None = None,
    family_status_mentions: str = "",
    dietary_prefs: str = "",
    travel_style: str = "",
    # AI Configuration
    ai_instruction_strength: str = "",
    ai_consistency_check: bool = False,
    ai_hallucination_brake: str = "",
    ai_reference_texts: list[str] | None = None,
    ai_do_not_say: list[str] | None = None,
    # AI Generation Metadata
    is_ai_generated: bool = True,
    generation_prompt: str = "",
    generation_model: str = "",
) -> Persona:
    """
    Create a new persona for a company.

    Args:
        company: Company this persona belongs to
        name: Persona name
        bio: Short biography
        (plus 100+ optional fields for identity, psychology, writing style, etc.)

    Returns:
        Created Persona instance

    Raises:
        SubscriptionLimitException: If company has reached persona limit
    """
    # Check limit
    org = company.organization
    limits = org.get_plan_limits()
    max_personas = limits.get("max_personas_per_company", 2)
    current_count = company.personas.filter(status__in=[PersonaStatus.DRAFT, PersonaStatus.ACTIVE]).count()

    if current_count >= max_personas:
        raise SubscriptionLimitException(
            message=f"Persona limit reached ({max_personas} per company). " f"Upgrade your plan to add more personas."
        )

    persona = Persona.objects.create(
        company=company,
        name=name,
        bio=bio,
        # Identity
        nickname=nickname,
        job_title_public=job_title_public,
        job_title_internal=job_title_internal,
        age=age,
        gender=gender,
        location=location,
        education_level=education_level,
        alma_mater=alma_mater,
        years_experience=years_experience,
        origin_story=origin_story,
        current_state=current_state,
        # Psychology
        archetype=archetype,
        mbti=mbti,
        values=values or [],
        frustrations=frustrations or [],
        enneagram_type=enneagram_type,
        big_five_traits=big_five_traits or {},
        archetype_mix=archetype_mix or {},
        core_values=core_values or [],
        pet_peeves=pet_peeves or [],
        motivators=motivators or [],
        optimism_level=optimism_level,
        risk_tolerance=risk_tolerance,
        # Writing Style
        vocabulary_level=vocabulary_level,
        sentence_style=sentence_style,
        humor_level=humor_level,
        formality_level=formality_level,
        # Linguistics
        complexity_level=complexity_level,
        sentence_length_pref=sentence_length_pref,
        vocabulary_type=vocabulary_type,
        active_passive_ratio=active_passive_ratio,
        perspective=perspective,
        swear_words_frequency=swear_words_frequency,
        buzzword_usage=buzzword_usage,
        metaphor_density=metaphor_density,
        uses_rhetorical_questions=uses_rhetorical_questions,
        uses_fillers=uses_fillers,
        humor_style=humor_style,
        cultural_references=cultural_references or [],
        catchphrases=catchphrases or [],
        # Signature Phrases
        signature_phrases=signature_phrases or [],
        emoji_usage=emoji_usage,
        # Formatting
        emoji_frequency=emoji_frequency,
        emoji_selection_logic=emoji_selection_logic,
        capitalization_style=capitalization_style,
        punctuation_style=punctuation_style,
        bullet_points_usage=bullet_points_usage,
        paragraph_structure=paragraph_structure,
        link_presentation=link_presentation,
        hashtag_style=hashtag_style,
        visual_hooks=visual_hooks or [],
        # Visual Style
        visual_style=visual_style,
        color_palette=color_palette or [],
        # Expertise
        expertise_topics=expertise_topics or [],
        content_angles=content_angles or [],
        primary_niche=primary_niche,
        secondary_topics=secondary_topics or [],
        authority_level=authority_level,
        knowledge_gaps=knowledge_gaps or [],
        contrarian_opinions=contrarian_opinions or [],
        favorite_tools=favorite_tools or [],
        teaching_style=teaching_style,
        data_orientation=data_orientation,
        # Social Behavior
        reply_style=reply_style,
        cta_style=cta_style,
        praise_style=praise_style,
        criticism_style=criticism_style,
        uses_engagement_baiting=uses_engagement_baiting,
        community_role=community_role,
        # Narrative
        story_structure=story_structure,
        emotional_arc=emotional_arc,
        focus_on=focus_on,
        opening_hooks=opening_hooks or [],
        sign_offs=sign_offs or [],
        # Lifestyle
        work_habits=work_habits,
        hobbies=hobbies or [],
        favorite_media=favorite_media or [],
        family_status_mentions=family_status_mentions,
        dietary_prefs=dietary_prefs,
        travel_style=travel_style,
        # AI Configuration
        ai_instruction_strength=ai_instruction_strength,
        ai_consistency_check=ai_consistency_check,
        ai_hallucination_brake=ai_hallucination_brake,
        ai_reference_texts=ai_reference_texts or [],
        ai_do_not_say=ai_do_not_say or [],
        # AI Generation Metadata
        is_ai_generated=is_ai_generated,
        generation_prompt=generation_prompt,
        generation_model=generation_model,
        status=PersonaStatus.DRAFT,
    )

    return persona


def persona_update(
    *,
    persona: Persona,
    name: str | None = None,
    bio: str | None = None,
    avatar_url: str | None = None,
    # Identity
    nickname: str | None = None,
    job_title_public: str | None = None,
    job_title_internal: str | None = None,
    age: int | None = None,
    gender: str | None = None,
    location: str | None = None,
    education_level: str | None = None,
    alma_mater: str | None = None,
    years_experience: int | None = None,
    origin_story: str | None = None,
    current_state: str | None = None,
    # Psychology
    archetype: str | None = None,
    mbti: str | None = None,
    values: list[str] | None = None,
    frustrations: list[str] | None = None,
    enneagram_type: str | None = None,
    big_five_traits: dict | None = None,
    archetype_mix: dict | None = None,
    core_values: list[str] | None = None,
    pet_peeves: list[str] | None = None,
    motivators: list[str] | None = None,
    optimism_level: int | None = None,
    risk_tolerance: int | None = None,
    # Writing Style
    vocabulary_level: str | None = None,
    sentence_style: str | None = None,
    humor_level: int | None = None,
    formality_level: int | None = None,
    # Linguistics
    complexity_level: str | None = None,
    sentence_length_pref: str | None = None,
    vocabulary_type: str | None = None,
    active_passive_ratio: float | None = None,
    perspective: str | None = None,
    swear_words_frequency: int | None = None,
    buzzword_usage: int | None = None,
    metaphor_density: int | None = None,
    uses_rhetorical_questions: bool | None = None,
    uses_fillers: bool | None = None,
    humor_style: str | None = None,
    cultural_references: list[str] | None = None,
    catchphrases: list[str] | None = None,
    # Signature Phrases
    signature_phrases: list[str] | None = None,
    emoji_usage: str | None = None,
    # Formatting
    emoji_frequency: int | None = None,
    emoji_selection_logic: str | None = None,
    capitalization_style: str | None = None,
    punctuation_style: str | None = None,
    bullet_points_usage: str | None = None,
    paragraph_structure: str | None = None,
    link_presentation: str | None = None,
    hashtag_style: str | None = None,
    visual_hooks: list[str] | None = None,
    # Visual Style
    visual_style: str | None = None,
    color_palette: list[str] | None = None,
    # Expertise
    expertise_topics: list[str] | None = None,
    content_angles: list[str] | None = None,
    primary_niche: str | None = None,
    secondary_topics: list[str] | None = None,
    authority_level: str | None = None,
    knowledge_gaps: list[str] | None = None,
    contrarian_opinions: list[str] | None = None,
    favorite_tools: list[str] | None = None,
    teaching_style: str | None = None,
    data_orientation: int | None = None,
    # Social Behavior
    reply_style: str | None = None,
    cta_style: str | None = None,
    praise_style: str | None = None,
    criticism_style: str | None = None,
    uses_engagement_baiting: bool | None = None,
    community_role: str | None = None,
    # Narrative
    story_structure: str | None = None,
    emotional_arc: str | None = None,
    focus_on: str | None = None,
    opening_hooks: list[str] | None = None,
    sign_offs: list[str] | None = None,
    # Lifestyle
    work_habits: str | None = None,
    hobbies: list[str] | None = None,
    favorite_media: list[str] | None = None,
    family_status_mentions: str | None = None,
    dietary_prefs: str | None = None,
    travel_style: str | None = None,
    # AI Configuration
    ai_instruction_strength: str | None = None,
    ai_consistency_check: bool | None = None,
    ai_hallucination_brake: str | None = None,
    ai_reference_texts: list[str] | None = None,
    ai_do_not_say: list[str] | None = None,
) -> Persona:
    """
    Update persona details.

    Args:
        persona: Persona to update
        (all other args are optional field updates)

    Returns:
        Updated Persona instance
    """
    update_fields = []

    field_map = {
        "name": name,
        "bio": bio,
        "avatar_url": avatar_url,
        # Identity
        "nickname": nickname,
        "job_title_public": job_title_public,
        "job_title_internal": job_title_internal,
        "age": age,
        "gender": gender,
        "location": location,
        "education_level": education_level,
        "alma_mater": alma_mater,
        "years_experience": years_experience,
        "origin_story": origin_story,
        "current_state": current_state,
        # Psychology
        "archetype": archetype,
        "mbti": mbti,
        "values": values,
        "frustrations": frustrations,
        "enneagram_type": enneagram_type,
        "big_five_traits": big_five_traits,
        "archetype_mix": archetype_mix,
        "core_values": core_values,
        "pet_peeves": pet_peeves,
        "motivators": motivators,
        "optimism_level": optimism_level,
        "risk_tolerance": risk_tolerance,
        # Writing Style
        "vocabulary_level": vocabulary_level,
        "sentence_style": sentence_style,
        "humor_level": humor_level,
        "formality_level": formality_level,
        # Linguistics
        "complexity_level": complexity_level,
        "sentence_length_pref": sentence_length_pref,
        "vocabulary_type": vocabulary_type,
        "active_passive_ratio": active_passive_ratio,
        "perspective": perspective,
        "swear_words_frequency": swear_words_frequency,
        "buzzword_usage": buzzword_usage,
        "metaphor_density": metaphor_density,
        "uses_rhetorical_questions": uses_rhetorical_questions,
        "uses_fillers": uses_fillers,
        "humor_style": humor_style,
        "cultural_references": cultural_references,
        "catchphrases": catchphrases,
        # Signature Phrases
        "signature_phrases": signature_phrases,
        "emoji_usage": emoji_usage,
        # Formatting
        "emoji_frequency": emoji_frequency,
        "emoji_selection_logic": emoji_selection_logic,
        "capitalization_style": capitalization_style,
        "punctuation_style": punctuation_style,
        "bullet_points_usage": bullet_points_usage,
        "paragraph_structure": paragraph_structure,
        "link_presentation": link_presentation,
        "hashtag_style": hashtag_style,
        "visual_hooks": visual_hooks,
        # Visual Style
        "visual_style": visual_style,
        "color_palette": color_palette,
        # Expertise
        "expertise_topics": expertise_topics,
        "content_angles": content_angles,
        "primary_niche": primary_niche,
        "secondary_topics": secondary_topics,
        "authority_level": authority_level,
        "knowledge_gaps": knowledge_gaps,
        "contrarian_opinions": contrarian_opinions,
        "favorite_tools": favorite_tools,
        "teaching_style": teaching_style,
        "data_orientation": data_orientation,
        # Social Behavior
        "reply_style": reply_style,
        "cta_style": cta_style,
        "praise_style": praise_style,
        "criticism_style": criticism_style,
        "uses_engagement_baiting": uses_engagement_baiting,
        "community_role": community_role,
        # Narrative
        "story_structure": story_structure,
        "emotional_arc": emotional_arc,
        "focus_on": focus_on,
        "opening_hooks": opening_hooks,
        "sign_offs": sign_offs,
        # Lifestyle
        "work_habits": work_habits,
        "hobbies": hobbies,
        "favorite_media": favorite_media,
        "family_status_mentions": family_status_mentions,
        "dietary_prefs": dietary_prefs,
        "travel_style": travel_style,
        # AI Configuration
        "ai_instruction_strength": ai_instruction_strength,
        "ai_consistency_check": ai_consistency_check,
        "ai_hallucination_brake": ai_hallucination_brake,
        "ai_reference_texts": ai_reference_texts,
        "ai_do_not_say": ai_do_not_say,
    }

    for field, value in field_map.items():
        if value is not None:
            setattr(persona, field, value)
            update_fields.append(field)

    if update_fields:
        persona.save(update_fields=update_fields)

    return persona


def persona_activate(*, persona: Persona) -> Persona:
    """
    Activate a persona.

    Args:
        persona: Persona to activate

    Returns:
        Activated Persona instance
    """
    persona.status = PersonaStatus.ACTIVE
    persona.save(update_fields=["status", "updated_at"])
    return persona


def persona_archive(*, persona: Persona) -> Persona:
    """
    Archive a persona.

    Args:
        persona: Persona to archive

    Returns:
        Archived Persona instance
    """
    persona.status = PersonaStatus.ARCHIVED
    persona.is_selected = False
    persona.save(update_fields=["status", "is_selected", "updated_at"])
    return persona


def persona_select(*, persona: Persona) -> Persona:
    """
    Select a persona for use in content generation.

    Args:
        persona: Persona to select

    Returns:
        Selected Persona instance
    """
    # Check if company can have more selected personas
    company = persona.company
    org = company.organization
    limits = org.get_plan_limits()
    max_personas = limits.get("max_personas_per_company", 2)

    selected_count = (
        company.personas.filter(is_selected=True, status=PersonaStatus.ACTIVE).exclude(id=persona.id).count()
    )

    if selected_count >= max_personas:
        raise SubscriptionLimitException(
            message=f"Can only select {max_personas} personas per company. "
            f"Deselect another persona or upgrade your plan."
        )

    persona.is_selected = True
    persona.selected_at = timezone.now()
    persona.status = PersonaStatus.ACTIVE
    persona.save(update_fields=["is_selected", "selected_at", "status", "updated_at"])
    return persona


def persona_deselect(*, persona: Persona) -> Persona:
    """
    Deselect a persona.

    Args:
        persona: Persona to deselect

    Returns:
        Deselected Persona instance
    """
    persona.is_selected = False
    persona.save(update_fields=["is_selected", "updated_at"])
    return persona


def bulk_create_personas(
    *,
    company: Company,
    personas_data: list[dict],
) -> list[Persona]:
    """
    Bulk create personas for a company (used during AI generation).

    Args:
        company: Company for the personas
        personas_data: List of persona data dictionaries

    Returns:
        List of created Persona instances
    """
    # Check total limit
    org = company.organization
    limits = org.get_plan_limits()
    max_personas = limits.get("max_personas_per_company", 2)
    current_count = company.personas.filter(status__in=[PersonaStatus.DRAFT, PersonaStatus.ACTIVE]).count()

    if current_count + len(personas_data) > max_personas:
        raise SubscriptionLimitException(
            message=f"Cannot create {len(personas_data)} personas. "
            f"Limit is {max_personas}, current: {current_count}."
        )

    personas = []
    with transaction.atomic():
        for data in personas_data:
            persona = Persona.objects.create(company=company, status=PersonaStatus.DRAFT, **data)
            personas.append(persona)

    return personas


def persona_delete(*, persona: Persona) -> None:
    """
    Delete a persona.

    Args:
        persona: Persona to delete
    """
    persona.delete()
