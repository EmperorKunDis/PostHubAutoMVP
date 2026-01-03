"""
Persona model for PostHub.

Personas are AI-generated fictional authors that write content for a company.
IMPORTANT: Persona belongs to COMPANY, not Organization!
"""

from django.contrib.postgres.fields import ArrayField
from django.db import models

from apps.core.models import BaseModel


class PersonaStatus(models.TextChoices):
    """Persona status choices."""

    DRAFT = "draft", "Draft"
    ACTIVE = "active", "Active"
    ARCHIVED = "archived", "Archived"


class JungArchetype(models.TextChoices):
    """Jung archetype choices for persona personality."""

    INNOCENT = "innocent", "Innocent"
    EVERYMAN = "everyman", "Everyman"
    HERO = "hero", "Hero"
    OUTLAW = "outlaw", "Outlaw"
    EXPLORER = "explorer", "Explorer"
    CREATOR = "creator", "Creator"
    RULER = "ruler", "Ruler"
    MAGICIAN = "magician", "Magician"
    LOVER = "lover", "Lover"
    CAREGIVER = "caregiver", "Caregiver"
    JESTER = "jester", "Jester"
    SAGE = "sage", "Sage"


class Persona(BaseModel):
    """
    AI-generated fictional author.

    IMPORTANT: Persona belongs to COMPANY, not Organization!
    Each company can have multiple personas up to the tier limit.
    """

    company = models.ForeignKey("companies.Company", on_delete=models.CASCADE, related_name="personas")

    # ========== BASIC INFORMATION (Original) ==========
    name = models.CharField(max_length=100)
    avatar_url = models.URLField(blank=True)
    bio = models.TextField(blank=True, help_text="Short biography")

    status = models.CharField(max_length=20, choices=PersonaStatus.choices, default=PersonaStatus.DRAFT, db_index=True)

    # ========== IDENTITY EXTENDED ==========
    nickname = models.CharField(max_length=50, blank=True, help_text="Casual nickname")
    job_title_public = models.CharField(max_length=100, blank=True, help_text="Public-facing job title")
    job_title_internal = models.CharField(max_length=100, blank=True, help_text="Internal role description")
    age = models.IntegerField(null=True, blank=True, help_text="Persona age")
    gender = models.CharField(max_length=50, blank=True, help_text="Gender identity")
    location = models.CharField(max_length=100, blank=True, help_text="Where persona is based")
    education_level = models.CharField(max_length=50, blank=True, help_text="Highest education level")
    alma_mater = models.CharField(max_length=100, blank=True, help_text="University/school attended")
    years_experience = models.IntegerField(null=True, blank=True, help_text="Years of experience in field")
    origin_story = models.TextField(blank=True, help_text="How persona got into this field")
    current_state = models.CharField(max_length=100, blank=True, help_text="Current life/career situation")

    # ========== PSYCHOLOGY (Original) ==========
    archetype = models.CharField(
        max_length=20, choices=JungArchetype.choices, blank=True, help_text="Jung archetype for personality"
    )
    mbti = models.CharField(max_length=4, blank=True, help_text="MBTI type (e.g., INTJ, ENFP)")
    values = ArrayField(models.CharField(max_length=50), default=list, blank=True, help_text="Personal values")
    frustrations = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="What frustrates this persona"
    )

    # ========== DEEP PSYCHOLOGY ==========
    enneagram_type = models.CharField(max_length=10, blank=True, help_text="Enneagram type (1-9)")
    big_five_traits = models.JSONField(
        default=dict,
        blank=True,
        help_text="Big Five: openness, conscientiousness, extraversion, agreeableness, neuroticism (0-100)",
    )
    archetype_mix = models.JSONField(default=dict, blank=True, help_text="Archetype mix: primary, secondary")
    core_values = ArrayField(
        models.CharField(max_length=50), default=list, blank=True, help_text="Core personal values"
    )
    pet_peeves = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Things that annoy persona"
    )
    motivators = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="What motivates persona"
    )
    optimism_level = models.IntegerField(null=True, blank=True, help_text="Optimism level 0-10")
    risk_tolerance = models.IntegerField(null=True, blank=True, help_text="Risk tolerance 0-10")

    # ========== WRITING STYLE (Original) ==========
    vocabulary_level = models.CharField(max_length=50, blank=True, help_text="simple, professional, academic")
    sentence_style = models.CharField(max_length=50, blank=True, help_text="short, mixed, complex")
    humor_level = models.IntegerField(default=50, help_text="0-100: 0=No humor, 100=Very humorous")
    formality_level = models.IntegerField(default=50, help_text="0-100: 0=Very casual, 100=Very formal")

    # ========== LINGUISTICS EXTENDED ==========
    complexity_level = models.CharField(max_length=50, blank=True, help_text="Simple, Academic, Poetic")
    sentence_length_pref = models.CharField(max_length=50, blank=True, help_text="Short, Long, Mixed")
    vocabulary_type = models.CharField(max_length=50, blank=True, help_text="Basic, Technical, Slang, Mix")
    active_passive_ratio = models.FloatField(null=True, blank=True, help_text="Active voice ratio 0.0-1.0")
    perspective = models.CharField(max_length=50, blank=True, help_text="I/Me, We/Us, You, Third person")
    swear_words_frequency = models.IntegerField(null=True, blank=True, help_text="Swear words usage 0-10")
    buzzword_usage = models.IntegerField(null=True, blank=True, help_text="Buzzword usage 0-10")
    metaphor_density = models.IntegerField(null=True, blank=True, help_text="Metaphor usage 0-10")
    uses_rhetorical_questions = models.BooleanField(default=False, help_text="Uses rhetorical questions")
    uses_fillers = models.BooleanField(default=False, help_text="Uses filler words (well, you know)")
    humor_style = models.CharField(
        max_length=30, blank=True, help_text="Sarcastic, Dad jokes, Self-deprecating, Dry, None"
    )
    cultural_references = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Cultural references used"
    )
    catchphrases = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Catchphrases and verbal tics"
    )

    # ========== SIGNATURE PHRASES (Original) ==========
    signature_phrases = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Characteristic phrases this persona uses"
    )
    emoji_usage = models.CharField(max_length=50, blank=True, help_text="none, minimal, moderate, frequent")

    # ========== FORMATTING ==========
    emoji_frequency = models.IntegerField(null=True, blank=True, help_text="Emoji frequency 0-10")
    emoji_selection_logic = models.CharField(max_length=50, blank=True, help_text="Literal, Abstract, Ironical")
    capitalization_style = models.CharField(
        max_length=50, blank=True, help_text="Standard, lowercase, ALL CAPS, Title Case"
    )
    punctuation_style = models.CharField(max_length=50, blank=True, help_text="Correct, Loose, Excessive!!!")
    bullet_points_usage = models.CharField(max_length=50, blank=True, help_text="Never, Heavy, Only lists")
    paragraph_structure = models.CharField(
        max_length=30, blank=True, help_text="Wall of text, One sentence, Short blocks"
    )
    link_presentation = models.CharField(max_length=30, blank=True, help_text="Inline, End of post, Never")
    hashtag_style = models.CharField(max_length=30, blank=True, help_text="None, Minimal, Heavy, CamelCase")
    visual_hooks = ArrayField(
        models.CharField(max_length=50), default=list, blank=True, help_text="Visual hooks used (arrows, dividers)"
    )

    # ========== VISUAL STYLE (Original) ==========
    visual_style = models.CharField(max_length=50, blank=True, help_text="Visual style for generated images")
    color_palette = ArrayField(
        models.CharField(max_length=7), default=list, blank=True, help_text="Hex color codes for brand colors"
    )

    # ========== EXPERTISE (Original) ==========
    expertise_topics = ArrayField(
        models.CharField(max_length=50), default=list, blank=True, help_text="Topics this persona is expert in"
    )
    content_angles = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Preferred angles for content"
    )

    # ========== EXPERTISE EXTENDED ==========
    primary_niche = models.CharField(max_length=100, blank=True, help_text="Primary expertise niche")
    secondary_topics = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Secondary topic areas"
    )
    authority_level = models.CharField(max_length=50, blank=True, help_text="Beginner, Peer, Expert, Thought leader")
    knowledge_gaps = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Topics persona admits not knowing"
    )
    contrarian_opinions = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Contrarian views persona holds"
    )
    favorite_tools = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Tools/software persona uses"
    )
    teaching_style = models.CharField(max_length=30, blank=True, help_text="Step-by-step, High level, Case studies")
    data_orientation = models.IntegerField(null=True, blank=True, help_text="Data-driven vs intuitive 0-10")

    # ========== SOCIAL BEHAVIOR ==========
    reply_style = models.CharField(
        max_length=50, blank=True, help_text="How persona replies: Quick wit, Thoughtful, Supportive"
    )
    cta_style = models.CharField(max_length=50, blank=True, help_text="CTA approach: Direct, Soft, Question-based")
    praise_style = models.CharField(max_length=50, blank=True, help_text="How persona gives praise")
    criticism_style = models.CharField(max_length=50, blank=True, help_text="How persona gives criticism")
    uses_engagement_baiting = models.BooleanField(default=False, help_text="Uses engagement bait tactics")
    community_role = models.CharField(max_length=50, blank=True, help_text="Leader, Connector, Observer, Provocateur")

    # ========== NARRATIVE ==========
    story_structure = models.CharField(
        max_length=50, blank=True, help_text="Hero's journey, Before/after, Problem/solution"
    )
    emotional_arc = models.CharField(max_length=50, blank=True, help_text="Typical emotional arc of posts")
    focus_on = models.CharField(max_length=50, blank=True, help_text="Process, Results, People, Ideas")
    opening_hooks = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Typical opening hooks"
    )
    sign_offs = ArrayField(models.CharField(max_length=100), default=list, blank=True, help_text="Typical sign-offs")

    # ========== LIFESTYLE ==========
    work_habits = models.CharField(max_length=30, blank=True, help_text="Early bird, Night owl, 9-5, Flexible")
    hobbies = ArrayField(models.CharField(max_length=50), default=list, blank=True, help_text="Personal hobbies")
    favorite_media = ArrayField(
        models.CharField(max_length=100), default=list, blank=True, help_text="Books, podcasts, shows they reference"
    )
    family_status_mentions = models.CharField(
        max_length=30, blank=True, help_text="Never, Sometimes, Often mentions family"
    )
    dietary_prefs = models.CharField(max_length=50, blank=True, help_text="Dietary preferences if relevant")
    travel_style = models.CharField(max_length=50, blank=True, help_text="Travel style if relevant")

    # ========== AI GENERATION METADATA (Original) ==========
    is_ai_generated = models.BooleanField(default=True, help_text="Whether persona was AI-generated")
    generation_prompt = models.TextField(blank=True, help_text="Prompt used to generate this persona")
    generation_model = models.CharField(max_length=50, blank=True, help_text="AI model used for generation")

    # ========== AI CONFIGURATION ==========
    ai_instruction_strength = models.CharField(
        max_length=20, blank=True, default="medium", help_text="How strictly AI follows persona: low, medium, high"
    )
    ai_consistency_check = models.BooleanField(default=True, help_text="Enable consistency checking across posts")
    ai_hallucination_brake = models.CharField(
        max_length=20, blank=True, default="medium", help_text="Hallucination prevention: low, medium, high"
    )
    ai_reference_texts = ArrayField(
        models.TextField(), default=list, blank=True, help_text="Reference texts for style matching"
    )
    ai_do_not_say = ArrayField(
        models.CharField(max_length=255), default=list, blank=True, help_text="Phrases persona should never use"
    )

    # ========== SELECTION TRACKING (Original) ==========
    is_selected = models.BooleanField(default=False, help_text="Whether this persona was selected by supervisor")
    selected_at = models.DateTimeField(null=True, blank=True, help_text="When persona was selected")

    class Meta:
        db_table = "personas"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["company", "status"]),
            models.Index(fields=["company", "is_selected"]),
            models.Index(fields=["company", "created_at"]),
        ]

    def __str__(self):
        return f"{self.name} ({self.company.name})"

    @property
    def is_active(self) -> bool:
        """Check if persona is active."""
        return self.status == PersonaStatus.ACTIVE

    def get_writing_style_description(self) -> dict:
        """Get human-readable writing style descriptions."""

        def level_to_text(value, low_label, high_label):
            if value < 30:
                return f"Very {low_label}"
            elif value < 45:
                return low_label
            elif value < 55:
                return "Balanced"
            elif value < 70:
                return high_label
            else:
                return f"Very {high_label}"

        return {
            "humor": level_to_text(self.humor_level, "Serious", "Humorous"),
            "formality": level_to_text(self.formality_level, "Casual", "Formal"),
            "vocabulary": self.vocabulary_level or "Not set",
            "sentences": self.sentence_style or "Not set",
        }

    def get_ai_context(self) -> str:
        """Generate AI context string for content generation."""
        parts = [f"Author: {self.name}"]

        if self.bio:
            parts.append(f"Bio: {self.bio}")

        if self.archetype:
            parts.append(f"Archetype: {self.get_archetype_display()}")

        if self.mbti:
            parts.append(f"MBTI: {self.mbti}")

        if self.values:
            parts.append(f"Values: {', '.join(self.values)}")

        if self.expertise_topics:
            parts.append(f"Expertise: {', '.join(self.expertise_topics)}")

        style = self.get_writing_style_description()
        parts.append(f"Writing style: {style['formality']}, {style['humor']}")

        if self.signature_phrases:
            parts.append(f"Signature phrases: {', '.join(self.signature_phrases[:3])}")

        return "\n".join(parts)
