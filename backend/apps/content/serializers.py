"""
Content serializers for PostHub.
DRF serializers with camelCase output for Topics, BlogPosts, and SocialPosts.
"""

from rest_framework import serializers

from apps.personas.serializers import PersonaListSerializer

from .models import BlogPost, ContentTemplate, ContentVersion, SocialPlatform, SocialPost, Topic

# =============================================================================
# CONTENT TEMPLATE SERIALIZERS
# =============================================================================


class ContentTemplateSerializer(serializers.ModelSerializer):
    """Full serializer for ContentTemplate model."""

    # camelCase mapping
    companyId = serializers.UUIDField(source="company_id", read_only=True)
    templateType = serializers.CharField(source="template_type")
    toneGuidance = serializers.CharField(source="tone_guidance", required=False, allow_blank=True)
    isDefault = serializers.BooleanField(source="is_default", read_only=True)
    usageCount = serializers.IntegerField(source="usage_count", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    # Computed fields from structure property
    sections = serializers.SerializerMethodField()
    placeholders = serializers.SerializerMethodField()

    class Meta:
        model = ContentTemplate
        fields = [
            "id",
            "companyId",
            "name",
            "description",
            "templateType",
            "structure",
            "toneGuidance",
            "isDefault",
            "usageCount",
            "sections",
            "placeholders",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = [
            "id",
            "companyId",
            "isDefault",
            "usageCount",
            "sections",
            "placeholders",
            "createdAt",
            "updatedAt",
        ]

    def get_sections(self, obj) -> list:
        """Get the list of sections from the template structure."""
        return obj.sections

    def get_placeholders(self, obj) -> dict:
        """Get the placeholders dictionary from the template structure."""
        return obj.placeholders


class ContentTemplateListSerializer(serializers.ModelSerializer):
    """Simplified serializer for template lists."""

    companyId = serializers.UUIDField(source="company_id", read_only=True)
    templateType = serializers.CharField(source="template_type", read_only=True)
    isDefault = serializers.BooleanField(source="is_default", read_only=True)
    usageCount = serializers.IntegerField(source="usage_count", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = ContentTemplate
        fields = [
            "id",
            "companyId",
            "name",
            "description",
            "templateType",
            "isDefault",
            "usageCount",
            "createdAt",
        ]


class ContentTemplateCreateSerializer(serializers.Serializer):
    """Serializer for creating a content template."""

    name = serializers.CharField(max_length=255)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    templateType = serializers.CharField(source="template_type", help_text="Template type (e.g., product_announcement)")
    structure = serializers.JSONField(
        required=False,
        default=dict,
        help_text="Template structure with sections and placeholders",
    )
    toneGuidance = serializers.CharField(
        source="tone_guidance", required=False, allow_blank=True, default="", help_text="Tone instructions for AI"
    )


class ContentTemplateUpdateSerializer(serializers.Serializer):
    """Serializer for updating a content template."""

    name = serializers.CharField(max_length=255, required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    templateType = serializers.CharField(source="template_type", required=False)
    structure = serializers.JSONField(required=False)
    toneGuidance = serializers.CharField(source="tone_guidance", required=False, allow_blank=True)


# =============================================================================
# TOPIC SERIALIZERS
# =============================================================================


class TopicSerializer(serializers.ModelSerializer):
    """Full serializer for Topic model."""

    # camelCase mapping
    companyId = serializers.UUIDField(source="company_id", read_only=True)
    personaId = serializers.UUIDField(source="persona_id", read_only=True)
    weekNumber = serializers.IntegerField(source="week_number", required=False, allow_null=True)
    approvedAt = serializers.DateTimeField(source="approved_at", read_only=True)
    approvedById = serializers.UUIDField(source="approved_by_id", read_only=True)
    rejectedAt = serializers.DateTimeField(source="rejected_at", read_only=True)
    rejectedById = serializers.UUIDField(source="rejected_by_id", read_only=True)
    rejectionReason = serializers.CharField(source="rejection_reason", read_only=True)
    isAiGenerated = serializers.BooleanField(source="is_ai_generated", read_only=True)
    generationPrompt = serializers.CharField(source="generation_prompt", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    # Nested serializer for persona
    persona = PersonaListSerializer(read_only=True)

    class Meta:
        model = Topic
        fields = [
            "id",
            "companyId",
            "personaId",
            "persona",
            "title",
            "description",
            "keywords",
            "month",
            "weekNumber",
            "status",
            "approvedAt",
            "approvedById",
            "rejectedAt",
            "rejectedById",
            "rejectionReason",
            "isAiGenerated",
            "generationPrompt",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = [
            "id",
            "companyId",
            "status",
            "approvedAt",
            "approvedById",
            "rejectedAt",
            "rejectedById",
            "rejectionReason",
            "isAiGenerated",
            "generationPrompt",
            "createdAt",
            "updatedAt",
        ]


class TopicListSerializer(serializers.ModelSerializer):
    """Simplified serializer for topic lists."""

    companyId = serializers.UUIDField(source="company_id", read_only=True)
    personaId = serializers.UUIDField(source="persona_id", read_only=True)
    weekNumber = serializers.IntegerField(source="week_number", read_only=True)
    isAiGenerated = serializers.BooleanField(source="is_ai_generated", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    # Persona name for display
    personaName = serializers.CharField(source="persona.name", read_only=True)

    class Meta:
        model = Topic
        fields = [
            "id",
            "companyId",
            "personaId",
            "personaName",
            "title",
            "description",
            "keywords",
            "month",
            "weekNumber",
            "status",
            "isAiGenerated",
            "createdAt",
        ]


class TopicCreateSerializer(serializers.Serializer):
    """Serializer for creating a topic."""

    personaId = serializers.UUIDField(help_text="Persona ID for this topic")
    title = serializers.CharField(max_length=255)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    keywords = serializers.ListField(child=serializers.CharField(max_length=50), required=False, default=list)
    month = serializers.DateField(help_text="First day of the month for this topic")
    weekNumber = serializers.IntegerField(
        source="week_number", required=False, allow_null=True, min_value=1, max_value=5
    )


class TopicUpdateSerializer(serializers.Serializer):
    """Serializer for updating a topic."""

    title = serializers.CharField(max_length=255, required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    keywords = serializers.ListField(child=serializers.CharField(max_length=50), required=False)
    weekNumber = serializers.IntegerField(
        source="week_number", required=False, allow_null=True, min_value=1, max_value=5
    )


class TopicRejectSerializer(serializers.Serializer):
    """Serializer for rejecting a topic."""

    reason = serializers.CharField(required=False, allow_blank=True, default="", help_text="Reason for rejection")


# =============================================================================
# BLOG POST SERIALIZERS
# =============================================================================


class BlogPostSerializer(serializers.ModelSerializer):
    """Full serializer for BlogPost model."""

    # camelCase mapping
    companyId = serializers.UUIDField(source="company_id", read_only=True)
    topicId = serializers.UUIDField(source="topic_id", read_only=True)
    personaId = serializers.UUIDField(source="persona_id", read_only=True)
    metaTitle = serializers.CharField(source="meta_title", read_only=True)
    metaDescription = serializers.CharField(source="meta_description", read_only=True)
    approvedAt = serializers.DateTimeField(source="approved_at", read_only=True)
    approvedById = serializers.UUIDField(source="approved_by_id", read_only=True)
    rejectedAt = serializers.DateTimeField(source="rejected_at", read_only=True)
    rejectedById = serializers.UUIDField(source="rejected_by_id", read_only=True)
    rejectionReason = serializers.CharField(source="rejection_reason", read_only=True)
    editedByMarketer = serializers.BooleanField(source="edited_by_marketer", read_only=True)
    editNotes = serializers.CharField(source="edit_notes", read_only=True)
    featuredImageUrl = serializers.URLField(source="featured_image_url", read_only=True)
    featuredImagePrompt = serializers.CharField(source="featured_image_prompt", read_only=True)
    wordCount = serializers.IntegerField(source="word_count", read_only=True)
    readingTimeMinutes = serializers.IntegerField(source="reading_time_minutes", read_only=True)
    generationTimeSeconds = serializers.FloatField(source="generation_time_seconds", read_only=True)
    generationModel = serializers.CharField(source="generation_model", read_only=True)
    generationTokens = serializers.IntegerField(source="generation_tokens", read_only=True)
    publishedAt = serializers.DateTimeField(source="published_at", read_only=True)
    publishedUrl = serializers.URLField(source="published_url", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    # Nested serializers
    persona = PersonaListSerializer(read_only=True)
    topic = TopicListSerializer(read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            "id",
            "companyId",
            "topicId",
            "topic",
            "personaId",
            "persona",
            "title",
            "content",
            "excerpt",
            "metaTitle",
            "metaDescription",
            "slug",
            "keywords",
            "status",
            "approvedAt",
            "approvedById",
            "rejectedAt",
            "rejectedById",
            "rejectionReason",
            "editedByMarketer",
            "editNotes",
            "featuredImageUrl",
            "featuredImagePrompt",
            "wordCount",
            "readingTimeMinutes",
            "generationTimeSeconds",
            "generationModel",
            "generationTokens",
            "publishedAt",
            "publishedUrl",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = [
            "id",
            "companyId",
            "topicId",
            "personaId",
            "slug",
            "status",
            "approvedAt",
            "approvedById",
            "rejectedAt",
            "rejectedById",
            "rejectionReason",
            "editedByMarketer",
            "editNotes",
            "featuredImageUrl",
            "featuredImagePrompt",
            "wordCount",
            "readingTimeMinutes",
            "generationTimeSeconds",
            "generationModel",
            "generationTokens",
            "publishedAt",
            "publishedUrl",
            "createdAt",
            "updatedAt",
        ]


class BlogPostListSerializer(serializers.ModelSerializer):
    """Simplified serializer for blog post lists."""

    companyId = serializers.UUIDField(source="company_id", read_only=True)
    topicId = serializers.UUIDField(source="topic_id", read_only=True)
    personaId = serializers.UUIDField(source="persona_id", read_only=True)
    wordCount = serializers.IntegerField(source="word_count", read_only=True)
    readingTimeMinutes = serializers.IntegerField(source="reading_time_minutes", read_only=True)
    editedByMarketer = serializers.BooleanField(source="edited_by_marketer", read_only=True)
    publishedAt = serializers.DateTimeField(source="published_at", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    # Display fields
    personaName = serializers.CharField(source="persona.name", read_only=True)
    topicTitle = serializers.CharField(source="topic.title", read_only=True)

    class Meta:
        model = BlogPost
        fields = [
            "id",
            "companyId",
            "topicId",
            "topicTitle",
            "personaId",
            "personaName",
            "title",
            "excerpt",
            "slug",
            "status",
            "wordCount",
            "readingTimeMinutes",
            "editedByMarketer",
            "publishedAt",
            "createdAt",
        ]


class BlogPostCreateSerializer(serializers.Serializer):
    """Serializer for creating a blog post."""

    topicId = serializers.UUIDField(help_text="Topic ID this post is based on")
    personaId = serializers.UUIDField(help_text="Persona ID for this post")
    title = serializers.CharField(max_length=255)
    content = serializers.CharField(help_text="Full blog post content (markdown)")
    excerpt = serializers.CharField(required=False, allow_blank=True, default="")
    metaTitle = serializers.CharField(source="meta_title", max_length=60, required=False, allow_blank=True, default="")
    metaDescription = serializers.CharField(
        source="meta_description", max_length=160, required=False, allow_blank=True, default=""
    )
    keywords = serializers.ListField(child=serializers.CharField(max_length=50), required=False, default=list)


class BlogPostUpdateSerializer(serializers.Serializer):
    """Serializer for updating a blog post."""

    title = serializers.CharField(max_length=255, required=False)
    content = serializers.CharField(required=False)
    excerpt = serializers.CharField(required=False, allow_blank=True)
    metaTitle = serializers.CharField(source="meta_title", max_length=60, required=False, allow_blank=True)
    metaDescription = serializers.CharField(source="meta_description", max_length=160, required=False, allow_blank=True)
    keywords = serializers.ListField(child=serializers.CharField(max_length=50), required=False)
    editNotes = serializers.CharField(
        source="edit_notes", required=False, allow_blank=True, default="", help_text="Notes about the edit"
    )


class BlogPostRejectSerializer(serializers.Serializer):
    """Serializer for rejecting a blog post."""

    reason = serializers.CharField(required=False, allow_blank=True, default="", help_text="Reason for rejection")


class BlogPostPublishSerializer(serializers.Serializer):
    """Serializer for publishing a blog post."""

    publishedUrl = serializers.URLField(
        source="published_url",
        required=False,
        allow_blank=True,
        default="",
        help_text="URL where the post was published",
    )


class BlogPostRegenerateSerializer(serializers.Serializer):
    """Serializer for regenerating a blog post with AI."""

    feedback = serializers.CharField(
        required=False,
        allow_blank=True,
        default="",
        max_length=2000,
        help_text="Optional feedback to guide regeneration",
    )
    preserveTitle = serializers.BooleanField(
        required=False, default=False, help_text="Whether to keep the existing title"
    )
    preserveExcerpt = serializers.BooleanField(
        required=False, default=False, help_text="Whether to keep the existing excerpt"
    )


# =============================================================================
# SOCIAL POST SERIALIZERS
# =============================================================================


class SocialPostSerializer(serializers.ModelSerializer):
    """Full serializer for SocialPost model."""

    # camelCase mapping
    companyId = serializers.UUIDField(source="company_id", read_only=True)
    blogPostId = serializers.UUIDField(source="blog_post_id", read_only=True)
    callToAction = serializers.CharField(source="call_to_action", read_only=True)
    imageUrl = serializers.URLField(source="image_url", read_only=True)
    imagePrompt = serializers.CharField(source="image_prompt", read_only=True)
    videoUrl = serializers.URLField(source="video_url", read_only=True)
    videoPrompt = serializers.CharField(source="video_prompt", read_only=True)
    characterCount = serializers.IntegerField(source="character_count", read_only=True)
    platformPreviewData = serializers.JSONField(source="platform_preview_data", read_only=True)
    approvedAt = serializers.DateTimeField(source="approved_at", read_only=True)
    approvedById = serializers.UUIDField(source="approved_by_id", read_only=True)
    rejectedAt = serializers.DateTimeField(source="rejected_at", read_only=True)
    rejectedById = serializers.UUIDField(source="rejected_by_id", read_only=True)
    rejectionReason = serializers.CharField(source="rejection_reason", read_only=True)
    scheduledAt = serializers.DateTimeField(source="scheduled_at", read_only=True)
    publishedAt = serializers.DateTimeField(source="published_at", read_only=True)
    publishedUrl = serializers.URLField(source="published_url", read_only=True)
    externalPostId = serializers.CharField(source="external_post_id", read_only=True)
    editedByMarketer = serializers.BooleanField(source="edited_by_marketer", read_only=True)
    editNotes = serializers.CharField(source="edit_notes", read_only=True)
    generationTimeSeconds = serializers.FloatField(source="generation_time_seconds", read_only=True)
    generationModel = serializers.CharField(source="generation_model", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    updatedAt = serializers.DateTimeField(source="updated_at", read_only=True)

    # Computed fields
    formattedContent = serializers.CharField(source="formatted_content", read_only=True)
    isWithinLimits = serializers.BooleanField(source="is_within_limits", read_only=True)
    platformLimits = serializers.SerializerMethodField()

    # Nested serializer
    blogPost = BlogPostListSerializer(source="blog_post", read_only=True)

    class Meta:
        model = SocialPost
        fields = [
            "id",
            "companyId",
            "blogPostId",
            "blogPost",
            "platform",
            "content",
            "hashtags",
            "callToAction",
            "imageUrl",
            "imagePrompt",
            "videoUrl",
            "videoPrompt",
            "characterCount",
            "platformPreviewData",
            "status",
            "approvedAt",
            "approvedById",
            "rejectedAt",
            "rejectedById",
            "rejectionReason",
            "scheduledAt",
            "publishedAt",
            "publishedUrl",
            "externalPostId",
            "editedByMarketer",
            "editNotes",
            "generationTimeSeconds",
            "generationModel",
            "formattedContent",
            "isWithinLimits",
            "platformLimits",
            "createdAt",
            "updatedAt",
        ]
        read_only_fields = [
            "id",
            "companyId",
            "blogPostId",
            "characterCount",
            "platformPreviewData",
            "status",
            "approvedAt",
            "approvedById",
            "rejectedAt",
            "rejectedById",
            "rejectionReason",
            "publishedAt",
            "publishedUrl",
            "externalPostId",
            "editedByMarketer",
            "editNotes",
            "generationTimeSeconds",
            "generationModel",
            "formattedContent",
            "isWithinLimits",
            "platformLimits",
            "createdAt",
            "updatedAt",
        ]

    def get_platformLimits(self, obj) -> dict:
        """Get platform character/media limits."""
        return obj.get_platform_limits()


class SocialPostListSerializer(serializers.ModelSerializer):
    """Simplified serializer for social post lists."""

    companyId = serializers.UUIDField(source="company_id", read_only=True)
    blogPostId = serializers.UUIDField(source="blog_post_id", read_only=True)
    characterCount = serializers.IntegerField(source="character_count", read_only=True)
    scheduledAt = serializers.DateTimeField(source="scheduled_at", read_only=True)
    publishedAt = serializers.DateTimeField(source="published_at", read_only=True)
    editedByMarketer = serializers.BooleanField(source="edited_by_marketer", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    # Computed
    isWithinLimits = serializers.BooleanField(source="is_within_limits", read_only=True)

    # Display fields
    blogPostTitle = serializers.CharField(source="blog_post.title", read_only=True)

    class Meta:
        model = SocialPost
        fields = [
            "id",
            "companyId",
            "blogPostId",
            "blogPostTitle",
            "platform",
            "content",
            "hashtags",
            "characterCount",
            "status",
            "scheduledAt",
            "publishedAt",
            "editedByMarketer",
            "isWithinLimits",
            "createdAt",
        ]


class SocialPostCreateSerializer(serializers.Serializer):
    """Serializer for creating a social post."""

    blogPostId = serializers.UUIDField(help_text="Blog post ID this is derived from")
    platform = serializers.ChoiceField(choices=SocialPlatform.choices, help_text="Target social platform")
    content = serializers.CharField(help_text="Post content")
    hashtags = serializers.ListField(child=serializers.CharField(max_length=50), required=False, default=list)
    callToAction = serializers.CharField(
        source="call_to_action", max_length=255, required=False, allow_blank=True, default=""
    )
    scheduledAt = serializers.DateTimeField(source="scheduled_at", required=False, allow_null=True)


class SocialPostUpdateSerializer(serializers.Serializer):
    """Serializer for updating a social post."""

    content = serializers.CharField(required=False)
    hashtags = serializers.ListField(child=serializers.CharField(max_length=50), required=False)
    callToAction = serializers.CharField(source="call_to_action", max_length=255, required=False, allow_blank=True)
    scheduledAt = serializers.DateTimeField(source="scheduled_at", required=False, allow_null=True)
    editNotes = serializers.CharField(
        source="edit_notes", required=False, allow_blank=True, default="", help_text="Notes about the edit"
    )


class SocialPostRejectSerializer(serializers.Serializer):
    """Serializer for rejecting a social post."""

    reason = serializers.CharField(required=False, allow_blank=True, default="", help_text="Reason for rejection")


class SocialPostPublishSerializer(serializers.Serializer):
    """Serializer for publishing a social post."""

    publishedUrl = serializers.URLField(
        source="published_url", required=False, allow_blank=True, default="", help_text="URL of the published post"
    )
    externalPostId = serializers.CharField(
        source="external_post_id",
        max_length=255,
        required=False,
        allow_blank=True,
        default="",
        help_text="Platform-specific post ID",
    )


# =============================================================================
# CONTENT STATS SERIALIZERS
# =============================================================================


class SocialPostStatsSerializer(serializers.Serializer):
    """Serializer for social post statistics."""

    total = serializers.IntegerField()
    draft = serializers.IntegerField()
    pending = serializers.IntegerField()
    approved = serializers.IntegerField()
    published = serializers.IntegerField()
    byPlatform = serializers.DictField(source="by_platform", child=serializers.IntegerField())


class ContentStatsSerializer(serializers.Serializer):
    """Serializer for content statistics."""

    topics = serializers.DictField(child=serializers.IntegerField())
    blogPosts = serializers.DictField(source="blog_posts", child=serializers.IntegerField())
    socialPosts = SocialPostStatsSerializer(source="social_posts")


class PendingApprovalsSerializer(serializers.Serializer):
    """Serializer for pending approvals count."""

    topics = serializers.IntegerField()
    blogPosts = serializers.IntegerField(source="blog_posts")
    socialPosts = serializers.IntegerField(source="social_posts")


# =============================================================================
# CONTENT VERSION SERIALIZERS
# =============================================================================


class ContentVersionSerializer(serializers.ModelSerializer):
    """Serializer for ContentVersion model."""

    # camelCase mapping
    contentType = serializers.CharField(source="content_type", read_only=True)
    contentId = serializers.UUIDField(source="content_id", read_only=True)
    versionNumber = serializers.IntegerField(source="version_number", read_only=True)
    contentSnapshot = serializers.JSONField(source="content_snapshot", read_only=True)
    changedById = serializers.UUIDField(source="changed_by_id", read_only=True)
    changedByName = serializers.SerializerMethodField()
    changeReason = serializers.CharField(source="change_reason", read_only=True)
    isAiGenerated = serializers.BooleanField(source="is_ai_generated", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = ContentVersion
        fields = [
            "id",
            "contentType",
            "contentId",
            "versionNumber",
            "contentSnapshot",
            "changedById",
            "changedByName",
            "changeReason",
            "isAiGenerated",
            "createdAt",
        ]

    def get_changedByName(self, obj) -> str | None:
        """Get the name of the user who made the change."""
        if obj.changed_by:
            return obj.changed_by.full_name or obj.changed_by.email
        return None


class ContentVersionListSerializer(serializers.ModelSerializer):
    """Simplified serializer for version lists."""

    versionNumber = serializers.IntegerField(source="version_number", read_only=True)
    changedByName = serializers.SerializerMethodField()
    changeReason = serializers.CharField(source="change_reason", read_only=True)
    isAiGenerated = serializers.BooleanField(source="is_ai_generated", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = ContentVersion
        fields = [
            "id",
            "versionNumber",
            "changedByName",
            "changeReason",
            "isAiGenerated",
            "createdAt",
        ]

    def get_changedByName(self, obj) -> str | None:
        """Get the name of the user who made the change."""
        if obj.changed_by:
            return obj.changed_by.full_name or obj.changed_by.email
        return None
