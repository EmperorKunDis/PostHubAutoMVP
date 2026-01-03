"""
Persona serializers for PostHub.

DRF serializers with camelCase output.
"""

from rest_framework import serializers

from .models import JungArchetype, Persona


class PersonaSerializer(serializers.ModelSerializer):
    """Serializer for Persona model."""

    # ========== BASIC INFO ==========
    companyId = serializers.UUIDField(source="company_id", read_only=True)
    avatarUrl = serializers.URLField(source="avatar_url", required=False, allow_blank=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    # ========== IDENTITY EXTENDED ==========
    jobTitlePublic = serializers.CharField(source="job_title_public", required=False, allow_blank=True)
    jobTitleInternal = serializers.CharField(source="job_title_internal", required=False, allow_blank=True)
    educationLevel = serializers.CharField(source="education_level", required=False, allow_blank=True)
    almaMater = serializers.CharField(source="alma_mater", required=False, allow_blank=True)
    yearsExperience = serializers.IntegerField(source="years_experience", required=False, allow_null=True)
    originStory = serializers.CharField(source="origin_story", required=False, allow_blank=True)
    currentState = serializers.CharField(source="current_state", required=False, allow_blank=True)

    # ========== DEEP PSYCHOLOGY ==========
    enneagramType = serializers.CharField(source="enneagram_type", required=False, allow_blank=True)
    bigFiveTraits = serializers.JSONField(source="big_five_traits", required=False)
    archetypeMix = serializers.JSONField(source="archetype_mix", required=False)
    coreValues = serializers.ListField(source="core_values", child=serializers.CharField(), required=False)
    petPeeves = serializers.ListField(source="pet_peeves", child=serializers.CharField(), required=False)
    motivators = serializers.ListField(child=serializers.CharField(), required=False)
    optimismLevel = serializers.IntegerField(source="optimism_level", required=False, allow_null=True)
    riskTolerance = serializers.IntegerField(source="risk_tolerance", required=False, allow_null=True)

    # ========== WRITING STYLE (Original) ==========
    vocabularyLevel = serializers.CharField(source="vocabulary_level", required=False, allow_blank=True)
    sentenceStyle = serializers.CharField(source="sentence_style", required=False, allow_blank=True)
    humorLevel = serializers.IntegerField(source="humor_level", required=False)
    formalityLevel = serializers.IntegerField(source="formality_level", required=False)

    # ========== LINGUISTICS EXTENDED ==========
    complexityLevel = serializers.CharField(source="complexity_level", required=False, allow_blank=True)
    sentenceLengthPref = serializers.CharField(source="sentence_length_pref", required=False, allow_blank=True)
    vocabularyType = serializers.CharField(source="vocabulary_type", required=False, allow_blank=True)
    activePassiveRatio = serializers.FloatField(source="active_passive_ratio", required=False, allow_null=True)
    swearWordsFrequency = serializers.IntegerField(source="swear_words_frequency", required=False, allow_null=True)
    buzzwordUsage = serializers.IntegerField(source="buzzword_usage", required=False, allow_null=True)
    metaphorDensity = serializers.IntegerField(source="metaphor_density", required=False, allow_null=True)
    usesRhetoricalQuestions = serializers.BooleanField(source="uses_rhetorical_questions", required=False)
    usesFillers = serializers.BooleanField(source="uses_fillers", required=False)
    humorStyle = serializers.CharField(source="humor_style", required=False, allow_blank=True)
    culturalReferences = serializers.ListField(
        source="cultural_references", child=serializers.CharField(), required=False
    )
    catchphrases = serializers.ListField(child=serializers.CharField(), required=False)

    # ========== SIGNATURE PHRASES ==========
    signaturePhrases = serializers.ListField(source="signature_phrases", child=serializers.CharField(), required=False)
    emojiUsage = serializers.CharField(source="emoji_usage", required=False, allow_blank=True)

    # ========== FORMATTING ==========
    emojiFrequency = serializers.IntegerField(source="emoji_frequency", required=False, allow_null=True)
    emojiSelectionLogic = serializers.CharField(source="emoji_selection_logic", required=False, allow_blank=True)
    capitalizationStyle = serializers.CharField(source="capitalization_style", required=False, allow_blank=True)
    punctuationStyle = serializers.CharField(source="punctuation_style", required=False, allow_blank=True)
    bulletPointsUsage = serializers.CharField(source="bullet_points_usage", required=False, allow_blank=True)
    paragraphStructure = serializers.CharField(source="paragraph_structure", required=False, allow_blank=True)
    linkPresentation = serializers.CharField(source="link_presentation", required=False, allow_blank=True)
    hashtagStyle = serializers.CharField(source="hashtag_style", required=False, allow_blank=True)
    visualHooks = serializers.ListField(source="visual_hooks", child=serializers.CharField(), required=False)

    # ========== VISUAL STYLE ==========
    visualStyle = serializers.CharField(source="visual_style", required=False, allow_blank=True)
    colorPalette = serializers.ListField(source="color_palette", child=serializers.CharField(), required=False)

    # ========== EXPERTISE (Original) ==========
    expertiseTopics = serializers.ListField(source="expertise_topics", child=serializers.CharField(), required=False)
    contentAngles = serializers.ListField(source="content_angles", child=serializers.CharField(), required=False)

    # ========== EXPERTISE EXTENDED ==========
    primaryNiche = serializers.CharField(source="primary_niche", required=False, allow_blank=True)
    secondaryTopics = serializers.ListField(source="secondary_topics", child=serializers.CharField(), required=False)
    authorityLevel = serializers.CharField(source="authority_level", required=False, allow_blank=True)
    knowledgeGaps = serializers.ListField(source="knowledge_gaps", child=serializers.CharField(), required=False)
    contrarianOpinions = serializers.ListField(
        source="contrarian_opinions", child=serializers.CharField(), required=False
    )
    favoriteTools = serializers.ListField(source="favorite_tools", child=serializers.CharField(), required=False)
    teachingStyle = serializers.CharField(source="teaching_style", required=False, allow_blank=True)
    dataOrientation = serializers.IntegerField(source="data_orientation", required=False, allow_null=True)

    # ========== SOCIAL BEHAVIOR ==========
    replyStyle = serializers.CharField(source="reply_style", required=False, allow_blank=True)
    ctaStyle = serializers.CharField(source="cta_style", required=False, allow_blank=True)
    praiseStyle = serializers.CharField(source="praise_style", required=False, allow_blank=True)
    criticismStyle = serializers.CharField(source="criticism_style", required=False, allow_blank=True)
    usesEngagementBaiting = serializers.BooleanField(source="uses_engagement_baiting", required=False)
    communityRole = serializers.CharField(source="community_role", required=False, allow_blank=True)

    # ========== NARRATIVE ==========
    storyStructure = serializers.CharField(source="story_structure", required=False, allow_blank=True)
    emotionalArc = serializers.CharField(source="emotional_arc", required=False, allow_blank=True)
    focusOn = serializers.CharField(source="focus_on", required=False, allow_blank=True)
    openingHooks = serializers.ListField(source="opening_hooks", child=serializers.CharField(), required=False)
    signOffs = serializers.ListField(source="sign_offs", child=serializers.CharField(), required=False)

    # ========== LIFESTYLE ==========
    workHabits = serializers.CharField(source="work_habits", required=False, allow_blank=True)
    hobbies = serializers.ListField(child=serializers.CharField(), required=False)
    favoriteMedia = serializers.ListField(source="favorite_media", child=serializers.CharField(), required=False)
    familyStatusMentions = serializers.CharField(source="family_status_mentions", required=False, allow_blank=True)
    dietaryPrefs = serializers.CharField(source="dietary_prefs", required=False, allow_blank=True)
    travelStyle = serializers.CharField(source="travel_style", required=False, allow_blank=True)

    # ========== AI GENERATION METADATA ==========
    isAiGenerated = serializers.BooleanField(source="is_ai_generated", read_only=True)
    generationPrompt = serializers.CharField(source="generation_prompt", read_only=True)
    generationModel = serializers.CharField(source="generation_model", read_only=True)

    # ========== AI CONFIGURATION ==========
    aiInstructionStrength = serializers.CharField(source="ai_instruction_strength", required=False, allow_blank=True)
    aiConsistencyCheck = serializers.BooleanField(source="ai_consistency_check", required=False)
    aiHallucinationBrake = serializers.CharField(source="ai_hallucination_brake", required=False, allow_blank=True)
    aiReferenceTexts = serializers.ListField(source="ai_reference_texts", child=serializers.CharField(), required=False)
    aiDoNotSay = serializers.ListField(source="ai_do_not_say", child=serializers.CharField(), required=False)

    # ========== SELECTION TRACKING ==========
    isSelected = serializers.BooleanField(source="is_selected", read_only=True)
    selectedAt = serializers.DateTimeField(source="selected_at", read_only=True)

    # ========== COMPUTED FIELDS ==========
    writingStyleDescription = serializers.SerializerMethodField()

    class Meta:
        model = Persona
        fields = [
            "id",
            "companyId",
            # Basic Info
            "name",
            "avatarUrl",
            "bio",
            "status",
            # Identity Extended
            "nickname",
            "jobTitlePublic",
            "jobTitleInternal",
            "age",
            "gender",
            "location",
            "educationLevel",
            "almaMater",
            "yearsExperience",
            "originStory",
            "currentState",
            # Psychology
            "archetype",
            "mbti",
            "values",
            "frustrations",
            "enneagramType",
            "bigFiveTraits",
            "archetypeMix",
            "coreValues",
            "petPeeves",
            "motivators",
            "optimismLevel",
            "riskTolerance",
            # Writing Style
            "vocabularyLevel",
            "sentenceStyle",
            "humorLevel",
            "formalityLevel",
            # Linguistics Extended
            "complexityLevel",
            "sentenceLengthPref",
            "vocabularyType",
            "activePassiveRatio",
            "perspective",
            "swearWordsFrequency",
            "buzzwordUsage",
            "metaphorDensity",
            "usesRhetoricalQuestions",
            "usesFillers",
            "humorStyle",
            "culturalReferences",
            "catchphrases",
            # Signature Phrases
            "signaturePhrases",
            "emojiUsage",
            # Formatting
            "emojiFrequency",
            "emojiSelectionLogic",
            "capitalizationStyle",
            "punctuationStyle",
            "bulletPointsUsage",
            "paragraphStructure",
            "linkPresentation",
            "hashtagStyle",
            "visualHooks",
            # Visual Style
            "visualStyle",
            "colorPalette",
            # Expertise
            "expertiseTopics",
            "contentAngles",
            "primaryNiche",
            "secondaryTopics",
            "authorityLevel",
            "knowledgeGaps",
            "contrarianOpinions",
            "favoriteTools",
            "teachingStyle",
            "dataOrientation",
            # Social Behavior
            "replyStyle",
            "ctaStyle",
            "praiseStyle",
            "criticismStyle",
            "usesEngagementBaiting",
            "communityRole",
            # Narrative
            "storyStructure",
            "emotionalArc",
            "focusOn",
            "openingHooks",
            "signOffs",
            # Lifestyle
            "workHabits",
            "hobbies",
            "favoriteMedia",
            "familyStatusMentions",
            "dietaryPrefs",
            "travelStyle",
            # AI Metadata
            "isAiGenerated",
            "generationPrompt",
            "generationModel",
            # AI Configuration
            "aiInstructionStrength",
            "aiConsistencyCheck",
            "aiHallucinationBrake",
            "aiReferenceTexts",
            "aiDoNotSay",
            # Selection
            "isSelected",
            "selectedAt",
            # Timestamps
            "createdAt",
            "updatedAt",
            # Computed
            "writingStyleDescription",
        ]
        read_only_fields = [
            "id",
            "companyId",
            "isAiGenerated",
            "generationPrompt",
            "generationModel",
            "isSelected",
            "selectedAt",
            "createdAt",
            "updatedAt",
        ]

    def get_writingStyleDescription(self, obj) -> dict:
        """Get human-readable writing style description."""
        return obj.get_writing_style_description()


class PersonaCreateSerializer(serializers.Serializer):
    """Serializer for creating a persona."""

    # ========== BASIC INFO ==========
    name = serializers.CharField(max_length=100)
    bio = serializers.CharField(required=False, allow_blank=True)

    # ========== IDENTITY ==========
    nickname = serializers.CharField(max_length=50, required=False, allow_blank=True)
    jobTitlePublic = serializers.CharField(source="job_title_public", max_length=100, required=False, allow_blank=True)
    jobTitleInternal = serializers.CharField(
        source="job_title_internal", max_length=100, required=False, allow_blank=True
    )
    age = serializers.IntegerField(required=False, allow_null=True)
    gender = serializers.CharField(max_length=20, required=False, allow_blank=True)
    location = serializers.CharField(max_length=100, required=False, allow_blank=True)
    educationLevel = serializers.CharField(source="education_level", max_length=50, required=False, allow_blank=True)
    almaMater = serializers.CharField(source="alma_mater", max_length=100, required=False, allow_blank=True)
    yearsExperience = serializers.IntegerField(source="years_experience", required=False, allow_null=True)
    originStory = serializers.CharField(source="origin_story", required=False, allow_blank=True)
    currentState = serializers.CharField(source="current_state", max_length=100, required=False, allow_blank=True)

    # ========== PSYCHOLOGY ==========
    archetype = serializers.ChoiceField(choices=JungArchetype.choices, required=False, allow_blank=True)
    mbti = serializers.CharField(max_length=4, required=False, allow_blank=True)
    values = serializers.ListField(child=serializers.CharField(max_length=50), required=False)
    frustrations = serializers.ListField(child=serializers.CharField(max_length=100), required=False)
    enneagramType = serializers.CharField(source="enneagram_type", max_length=10, required=False, allow_blank=True)
    bigFiveTraits = serializers.JSONField(source="big_five_traits", required=False)
    archetypeMix = serializers.JSONField(source="archetype_mix", required=False)
    coreValues = serializers.ListField(source="core_values", child=serializers.CharField(), required=False)
    petPeeves = serializers.ListField(source="pet_peeves", child=serializers.CharField(), required=False)
    motivators = serializers.ListField(child=serializers.CharField(), required=False)
    optimismLevel = serializers.IntegerField(
        source="optimism_level", min_value=0, max_value=10, required=False, allow_null=True
    )
    riskTolerance = serializers.IntegerField(
        source="risk_tolerance", min_value=0, max_value=10, required=False, allow_null=True
    )

    # ========== WRITING STYLE ==========
    vocabularyLevel = serializers.CharField(source="vocabulary_level", max_length=20, required=False, allow_blank=True)
    sentenceStyle = serializers.CharField(source="sentence_style", max_length=20, required=False, allow_blank=True)
    humorLevel = serializers.IntegerField(source="humor_level", min_value=0, max_value=100, required=False)
    formalityLevel = serializers.IntegerField(source="formality_level", min_value=0, max_value=100, required=False)

    # ========== LINGUISTICS ==========
    complexityLevel = serializers.CharField(source="complexity_level", max_length=20, required=False, allow_blank=True)
    sentenceLengthPref = serializers.CharField(
        source="sentence_length_pref", max_length=20, required=False, allow_blank=True
    )
    vocabularyType = serializers.CharField(source="vocabulary_type", max_length=20, required=False, allow_blank=True)
    activePassiveRatio = serializers.FloatField(source="active_passive_ratio", required=False, allow_null=True)
    perspective = serializers.CharField(max_length=20, required=False, allow_blank=True)
    swearWordsFrequency = serializers.IntegerField(
        source="swear_words_frequency", min_value=0, max_value=10, required=False, allow_null=True
    )
    buzzwordUsage = serializers.IntegerField(
        source="buzzword_usage", min_value=0, max_value=10, required=False, allow_null=True
    )
    metaphorDensity = serializers.IntegerField(
        source="metaphor_density", min_value=0, max_value=10, required=False, allow_null=True
    )
    usesRhetoricalQuestions = serializers.BooleanField(source="uses_rhetorical_questions", required=False)
    usesFillers = serializers.BooleanField(source="uses_fillers", required=False)
    humorStyle = serializers.CharField(source="humor_style", max_length=30, required=False, allow_blank=True)
    culturalReferences = serializers.ListField(
        source="cultural_references", child=serializers.CharField(), required=False
    )
    catchphrases = serializers.ListField(child=serializers.CharField(), required=False)

    # ========== SIGNATURE PHRASES ==========
    signaturePhrases = serializers.ListField(
        source="signature_phrases", child=serializers.CharField(max_length=255), required=False
    )
    emojiUsage = serializers.CharField(source="emoji_usage", max_length=20, required=False, allow_blank=True)

    # ========== FORMATTING ==========
    emojiFrequency = serializers.IntegerField(
        source="emoji_frequency", min_value=0, max_value=10, required=False, allow_null=True
    )
    emojiSelectionLogic = serializers.CharField(
        source="emoji_selection_logic", max_length=20, required=False, allow_blank=True
    )
    capitalizationStyle = serializers.CharField(
        source="capitalization_style", max_length=20, required=False, allow_blank=True
    )
    punctuationStyle = serializers.CharField(
        source="punctuation_style", max_length=20, required=False, allow_blank=True
    )
    bulletPointsUsage = serializers.CharField(
        source="bullet_points_usage", max_length=20, required=False, allow_blank=True
    )
    paragraphStructure = serializers.CharField(
        source="paragraph_structure", max_length=30, required=False, allow_blank=True
    )
    linkPresentation = serializers.CharField(
        source="link_presentation", max_length=30, required=False, allow_blank=True
    )
    hashtagStyle = serializers.CharField(source="hashtag_style", max_length=30, required=False, allow_blank=True)
    visualHooks = serializers.ListField(source="visual_hooks", child=serializers.CharField(), required=False)

    # ========== VISUAL STYLE ==========
    visualStyle = serializers.CharField(source="visual_style", max_length=50, required=False, allow_blank=True)
    colorPalette = serializers.ListField(
        source="color_palette", child=serializers.CharField(max_length=7), required=False
    )

    # ========== EXPERTISE ==========
    expertiseTopics = serializers.ListField(
        source="expertise_topics", child=serializers.CharField(max_length=50), required=False
    )
    contentAngles = serializers.ListField(
        source="content_angles", child=serializers.CharField(max_length=100), required=False
    )
    primaryNiche = serializers.CharField(source="primary_niche", max_length=100, required=False, allow_blank=True)
    secondaryTopics = serializers.ListField(source="secondary_topics", child=serializers.CharField(), required=False)
    authorityLevel = serializers.CharField(source="authority_level", max_length=20, required=False, allow_blank=True)
    knowledgeGaps = serializers.ListField(source="knowledge_gaps", child=serializers.CharField(), required=False)
    contrarianOpinions = serializers.ListField(
        source="contrarian_opinions", child=serializers.CharField(), required=False
    )
    favoriteTools = serializers.ListField(source="favorite_tools", child=serializers.CharField(), required=False)
    teachingStyle = serializers.CharField(source="teaching_style", max_length=30, required=False, allow_blank=True)
    dataOrientation = serializers.IntegerField(
        source="data_orientation", min_value=0, max_value=10, required=False, allow_null=True
    )

    # ========== SOCIAL BEHAVIOR ==========
    replyStyle = serializers.CharField(source="reply_style", max_length=50, required=False, allow_blank=True)
    ctaStyle = serializers.CharField(source="cta_style", max_length=50, required=False, allow_blank=True)
    praiseStyle = serializers.CharField(source="praise_style", max_length=50, required=False, allow_blank=True)
    criticismStyle = serializers.CharField(source="criticism_style", max_length=50, required=False, allow_blank=True)
    usesEngagementBaiting = serializers.BooleanField(source="uses_engagement_baiting", required=False)
    communityRole = serializers.CharField(source="community_role", max_length=50, required=False, allow_blank=True)

    # ========== NARRATIVE ==========
    storyStructure = serializers.CharField(source="story_structure", max_length=50, required=False, allow_blank=True)
    emotionalArc = serializers.CharField(source="emotional_arc", max_length=50, required=False, allow_blank=True)
    focusOn = serializers.CharField(source="focus_on", max_length=50, required=False, allow_blank=True)
    openingHooks = serializers.ListField(source="opening_hooks", child=serializers.CharField(), required=False)
    signOffs = serializers.ListField(source="sign_offs", child=serializers.CharField(), required=False)

    # ========== LIFESTYLE ==========
    workHabits = serializers.CharField(source="work_habits", max_length=30, required=False, allow_blank=True)
    hobbies = serializers.ListField(child=serializers.CharField(), required=False)
    favoriteMedia = serializers.ListField(source="favorite_media", child=serializers.CharField(), required=False)
    familyStatusMentions = serializers.CharField(
        source="family_status_mentions", max_length=30, required=False, allow_blank=True
    )
    dietaryPrefs = serializers.CharField(source="dietary_prefs", max_length=50, required=False, allow_blank=True)
    travelStyle = serializers.CharField(source="travel_style", max_length=50, required=False, allow_blank=True)

    # ========== AI CONFIGURATION ==========
    aiInstructionStrength = serializers.CharField(
        source="ai_instruction_strength", max_length=20, required=False, allow_blank=True
    )
    aiConsistencyCheck = serializers.BooleanField(source="ai_consistency_check", required=False)
    aiHallucinationBrake = serializers.CharField(
        source="ai_hallucination_brake", max_length=20, required=False, allow_blank=True
    )
    aiReferenceTexts = serializers.ListField(source="ai_reference_texts", child=serializers.CharField(), required=False)
    aiDoNotSay = serializers.ListField(source="ai_do_not_say", child=serializers.CharField(), required=False)


class PersonaUpdateSerializer(serializers.Serializer):
    """Serializer for updating a persona."""

    # ========== BASIC INFO ==========
    name = serializers.CharField(max_length=100, required=False)
    avatarUrl = serializers.URLField(source="avatar_url", required=False, allow_blank=True)
    bio = serializers.CharField(required=False, allow_blank=True)

    # ========== IDENTITY ==========
    nickname = serializers.CharField(max_length=50, required=False, allow_blank=True)
    jobTitlePublic = serializers.CharField(source="job_title_public", max_length=100, required=False, allow_blank=True)
    jobTitleInternal = serializers.CharField(
        source="job_title_internal", max_length=100, required=False, allow_blank=True
    )
    age = serializers.IntegerField(required=False, allow_null=True)
    gender = serializers.CharField(max_length=20, required=False, allow_blank=True)
    location = serializers.CharField(max_length=100, required=False, allow_blank=True)
    educationLevel = serializers.CharField(source="education_level", max_length=50, required=False, allow_blank=True)
    almaMater = serializers.CharField(source="alma_mater", max_length=100, required=False, allow_blank=True)
    yearsExperience = serializers.IntegerField(source="years_experience", required=False, allow_null=True)
    originStory = serializers.CharField(source="origin_story", required=False, allow_blank=True)
    currentState = serializers.CharField(source="current_state", max_length=100, required=False, allow_blank=True)

    # ========== PSYCHOLOGY ==========
    archetype = serializers.ChoiceField(choices=JungArchetype.choices, required=False, allow_blank=True)
    mbti = serializers.CharField(max_length=4, required=False, allow_blank=True)
    values = serializers.ListField(child=serializers.CharField(max_length=50), required=False)
    frustrations = serializers.ListField(child=serializers.CharField(max_length=100), required=False)
    enneagramType = serializers.CharField(source="enneagram_type", max_length=10, required=False, allow_blank=True)
    bigFiveTraits = serializers.JSONField(source="big_five_traits", required=False)
    archetypeMix = serializers.JSONField(source="archetype_mix", required=False)
    coreValues = serializers.ListField(source="core_values", child=serializers.CharField(), required=False)
    petPeeves = serializers.ListField(source="pet_peeves", child=serializers.CharField(), required=False)
    motivators = serializers.ListField(child=serializers.CharField(), required=False)
    optimismLevel = serializers.IntegerField(
        source="optimism_level", min_value=0, max_value=10, required=False, allow_null=True
    )
    riskTolerance = serializers.IntegerField(
        source="risk_tolerance", min_value=0, max_value=10, required=False, allow_null=True
    )

    # ========== WRITING STYLE ==========
    vocabularyLevel = serializers.CharField(source="vocabulary_level", max_length=20, required=False, allow_blank=True)
    sentenceStyle = serializers.CharField(source="sentence_style", max_length=20, required=False, allow_blank=True)
    humorLevel = serializers.IntegerField(source="humor_level", min_value=0, max_value=100, required=False)
    formalityLevel = serializers.IntegerField(source="formality_level", min_value=0, max_value=100, required=False)

    # ========== LINGUISTICS ==========
    complexityLevel = serializers.CharField(source="complexity_level", max_length=20, required=False, allow_blank=True)
    sentenceLengthPref = serializers.CharField(
        source="sentence_length_pref", max_length=20, required=False, allow_blank=True
    )
    vocabularyType = serializers.CharField(source="vocabulary_type", max_length=20, required=False, allow_blank=True)
    activePassiveRatio = serializers.FloatField(source="active_passive_ratio", required=False, allow_null=True)
    perspective = serializers.CharField(max_length=20, required=False, allow_blank=True)
    swearWordsFrequency = serializers.IntegerField(
        source="swear_words_frequency", min_value=0, max_value=10, required=False, allow_null=True
    )
    buzzwordUsage = serializers.IntegerField(
        source="buzzword_usage", min_value=0, max_value=10, required=False, allow_null=True
    )
    metaphorDensity = serializers.IntegerField(
        source="metaphor_density", min_value=0, max_value=10, required=False, allow_null=True
    )
    usesRhetoricalQuestions = serializers.BooleanField(source="uses_rhetorical_questions", required=False)
    usesFillers = serializers.BooleanField(source="uses_fillers", required=False)
    humorStyle = serializers.CharField(source="humor_style", max_length=30, required=False, allow_blank=True)
    culturalReferences = serializers.ListField(
        source="cultural_references", child=serializers.CharField(), required=False
    )
    catchphrases = serializers.ListField(child=serializers.CharField(), required=False)

    # ========== SIGNATURE PHRASES ==========
    signaturePhrases = serializers.ListField(
        source="signature_phrases", child=serializers.CharField(max_length=255), required=False
    )
    emojiUsage = serializers.CharField(source="emoji_usage", max_length=20, required=False, allow_blank=True)

    # ========== FORMATTING ==========
    emojiFrequency = serializers.IntegerField(
        source="emoji_frequency", min_value=0, max_value=10, required=False, allow_null=True
    )
    emojiSelectionLogic = serializers.CharField(
        source="emoji_selection_logic", max_length=20, required=False, allow_blank=True
    )
    capitalizationStyle = serializers.CharField(
        source="capitalization_style", max_length=20, required=False, allow_blank=True
    )
    punctuationStyle = serializers.CharField(
        source="punctuation_style", max_length=20, required=False, allow_blank=True
    )
    bulletPointsUsage = serializers.CharField(
        source="bullet_points_usage", max_length=20, required=False, allow_blank=True
    )
    paragraphStructure = serializers.CharField(
        source="paragraph_structure", max_length=30, required=False, allow_blank=True
    )
    linkPresentation = serializers.CharField(
        source="link_presentation", max_length=30, required=False, allow_blank=True
    )
    hashtagStyle = serializers.CharField(source="hashtag_style", max_length=30, required=False, allow_blank=True)
    visualHooks = serializers.ListField(source="visual_hooks", child=serializers.CharField(), required=False)

    # ========== VISUAL STYLE ==========
    visualStyle = serializers.CharField(source="visual_style", max_length=50, required=False, allow_blank=True)
    colorPalette = serializers.ListField(
        source="color_palette", child=serializers.CharField(max_length=7), required=False
    )

    # ========== EXPERTISE ==========
    expertiseTopics = serializers.ListField(
        source="expertise_topics", child=serializers.CharField(max_length=50), required=False
    )
    contentAngles = serializers.ListField(
        source="content_angles", child=serializers.CharField(max_length=100), required=False
    )
    primaryNiche = serializers.CharField(source="primary_niche", max_length=100, required=False, allow_blank=True)
    secondaryTopics = serializers.ListField(source="secondary_topics", child=serializers.CharField(), required=False)
    authorityLevel = serializers.CharField(source="authority_level", max_length=20, required=False, allow_blank=True)
    knowledgeGaps = serializers.ListField(source="knowledge_gaps", child=serializers.CharField(), required=False)
    contrarianOpinions = serializers.ListField(
        source="contrarian_opinions", child=serializers.CharField(), required=False
    )
    favoriteTools = serializers.ListField(source="favorite_tools", child=serializers.CharField(), required=False)
    teachingStyle = serializers.CharField(source="teaching_style", max_length=30, required=False, allow_blank=True)
    dataOrientation = serializers.IntegerField(
        source="data_orientation", min_value=0, max_value=10, required=False, allow_null=True
    )

    # ========== SOCIAL BEHAVIOR ==========
    replyStyle = serializers.CharField(source="reply_style", max_length=50, required=False, allow_blank=True)
    ctaStyle = serializers.CharField(source="cta_style", max_length=50, required=False, allow_blank=True)
    praiseStyle = serializers.CharField(source="praise_style", max_length=50, required=False, allow_blank=True)
    criticismStyle = serializers.CharField(source="criticism_style", max_length=50, required=False, allow_blank=True)
    usesEngagementBaiting = serializers.BooleanField(source="uses_engagement_baiting", required=False)
    communityRole = serializers.CharField(source="community_role", max_length=50, required=False, allow_blank=True)

    # ========== NARRATIVE ==========
    storyStructure = serializers.CharField(source="story_structure", max_length=50, required=False, allow_blank=True)
    emotionalArc = serializers.CharField(source="emotional_arc", max_length=50, required=False, allow_blank=True)
    focusOn = serializers.CharField(source="focus_on", max_length=50, required=False, allow_blank=True)
    openingHooks = serializers.ListField(source="opening_hooks", child=serializers.CharField(), required=False)
    signOffs = serializers.ListField(source="sign_offs", child=serializers.CharField(), required=False)

    # ========== LIFESTYLE ==========
    workHabits = serializers.CharField(source="work_habits", max_length=30, required=False, allow_blank=True)
    hobbies = serializers.ListField(child=serializers.CharField(), required=False)
    favoriteMedia = serializers.ListField(source="favorite_media", child=serializers.CharField(), required=False)
    familyStatusMentions = serializers.CharField(
        source="family_status_mentions", max_length=30, required=False, allow_blank=True
    )
    dietaryPrefs = serializers.CharField(source="dietary_prefs", max_length=50, required=False, allow_blank=True)
    travelStyle = serializers.CharField(source="travel_style", max_length=50, required=False, allow_blank=True)

    # ========== AI CONFIGURATION ==========
    aiInstructionStrength = serializers.CharField(
        source="ai_instruction_strength", max_length=20, required=False, allow_blank=True
    )
    aiConsistencyCheck = serializers.BooleanField(source="ai_consistency_check", required=False)
    aiHallucinationBrake = serializers.CharField(
        source="ai_hallucination_brake", max_length=20, required=False, allow_blank=True
    )
    aiReferenceTexts = serializers.ListField(source="ai_reference_texts", child=serializers.CharField(), required=False)
    aiDoNotSay = serializers.ListField(source="ai_do_not_say", child=serializers.CharField(), required=False)


class PersonaListSerializer(serializers.ModelSerializer):
    """Simplified serializer for persona lists."""

    companyId = serializers.UUIDField(source="company_id", read_only=True)
    avatarUrl = serializers.URLField(source="avatar_url", read_only=True)
    isSelected = serializers.BooleanField(source="is_selected", read_only=True)
    isActive = serializers.BooleanField(source="is_active", read_only=True)
    expertiseTopics = serializers.ListField(source="expertise_topics", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    jobTitlePublic = serializers.CharField(source="job_title_public", read_only=True)
    vocabularyLevel = serializers.CharField(source="vocabulary_level", read_only=True)
    formalityLevel = serializers.IntegerField(source="formality_level", read_only=True)

    class Meta:
        model = Persona
        fields = [
            "id",
            "companyId",
            "name",
            "avatarUrl",
            "bio",
            "status",
            "archetype",
            "mbti",
            "isSelected",
            "isActive",
            "expertiseTopics",
            "jobTitlePublic",
            "vocabularyLevel",
            "formalityLevel",
            "createdAt",
        ]


class PersonaSelectSerializer(serializers.Serializer):
    """Serializer for selecting/deselecting personas."""

    personaIds = serializers.ListField(child=serializers.UUIDField(), help_text="List of persona IDs to select")


class GeneratePersonasSerializer(serializers.Serializer):
    """Serializer for generating personas via AI."""

    companyId = serializers.UUIDField(help_text="Company ID to generate personas for")
    count = serializers.IntegerField(default=6, min_value=1, max_value=10, help_text="Number of personas to generate")
