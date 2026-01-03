"""
Serializers for AI Gateway API.

Uses camelCase for API responses following project conventions.
"""

from rest_framework import serializers

from apps.ai_gateway.models import AIJob


class AIJobSerializer(serializers.ModelSerializer):
    """Serializer for AIJob model."""

    # camelCase output fields
    jobType = serializers.CharField(source="job_type", read_only=True)
    jobTypeDisplay = serializers.CharField(source="get_job_type_display", read_only=True)
    statusDisplay = serializers.CharField(source="get_status_display", read_only=True)
    inputData = serializers.JSONField(source="input_data", read_only=True)
    outputData = serializers.JSONField(source="output_data", read_only=True)
    errorMessage = serializers.CharField(source="error_message", read_only=True)
    errorDetails = serializers.JSONField(source="error_details", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    startedAt = serializers.DateTimeField(source="started_at", read_only=True)
    completedAt = serializers.DateTimeField(source="completed_at", read_only=True)
    retryCount = serializers.IntegerField(source="retry_count", read_only=True)
    maxRetries = serializers.IntegerField(source="max_retries", read_only=True)
    celeryTaskId = serializers.CharField(source="celery_task_id", read_only=True)
    progress = serializers.IntegerField(read_only=True)
    progressMessage = serializers.CharField(source="progress_message", read_only=True)
    tokensUsed = serializers.IntegerField(source="tokens_used", read_only=True)
    generationTimeSeconds = serializers.FloatField(source="generation_time_seconds", read_only=True)
    canRetry = serializers.BooleanField(source="can_retry", read_only=True)
    isFinished = serializers.BooleanField(source="is_finished", read_only=True)
    durationSeconds = serializers.FloatField(source="duration_seconds", read_only=True)

    # Related fields
    companyId = serializers.UUIDField(source="company_id", read_only=True)
    companyName = serializers.CharField(source="company.name", read_only=True)
    createdById = serializers.UUIDField(source="created_by_id", read_only=True)

    class Meta:
        model = AIJob
        fields = [
            "id",
            "companyId",
            "companyName",
            "createdById",
            "jobType",
            "jobTypeDisplay",
            "status",
            "statusDisplay",
            "inputData",
            "outputData",
            "errorMessage",
            "errorDetails",
            "createdAt",
            "startedAt",
            "completedAt",
            "retryCount",
            "maxRetries",
            "celeryTaskId",
            "priority",
            "progress",
            "progressMessage",
            "tokensUsed",
            "generationTimeSeconds",
            "canRetry",
            "isFinished",
            "durationSeconds",
        ]
        read_only_fields = fields


class AIJobListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for job listing."""

    jobType = serializers.CharField(source="job_type", read_only=True)
    jobTypeDisplay = serializers.CharField(source="get_job_type_display", read_only=True)
    statusDisplay = serializers.CharField(source="get_status_display", read_only=True)
    createdAt = serializers.DateTimeField(source="created_at", read_only=True)
    completedAt = serializers.DateTimeField(source="completed_at", read_only=True)
    isFinished = serializers.BooleanField(source="is_finished", read_only=True)
    progress = serializers.IntegerField(read_only=True)
    progressMessage = serializers.CharField(source="progress_message", read_only=True)
    companyName = serializers.CharField(source="company.name", read_only=True)

    class Meta:
        model = AIJob
        fields = [
            "id",
            "companyName",
            "jobType",
            "jobTypeDisplay",
            "status",
            "statusDisplay",
            "progress",
            "progressMessage",
            "createdAt",
            "completedAt",
            "isFinished",
        ]
        read_only_fields = fields


# =============================================================================
# INPUT SERIALIZERS FOR JOB CREATION
# =============================================================================


class ScrapeDNAInputSerializer(serializers.Serializer):
    """Input for DNA scraping job."""

    website = serializers.URLField(required=False, help_text="Company website URL")
    name = serializers.CharField(required=False, max_length=255, help_text="Company name override")


class GeneratePersonasInputSerializer(serializers.Serializer):
    """Input for persona generation job."""

    count = serializers.IntegerField(
        required=False, default=6, min_value=1, max_value=12, help_text="Number of personas to generate"
    )


class GenerateTopicsInputSerializer(serializers.Serializer):
    """Input for topic generation job."""

    personaId = serializers.UUIDField(source="persona_id", required=True, help_text="Persona ID to generate topics for")
    month = serializers.RegexField(regex=r"^\d{4}-\d{2}$", required=True, help_text="Target month in YYYY-MM format")
    count = serializers.IntegerField(
        required=False, default=4, min_value=1, max_value=10, help_text="Number of topics to generate"
    )


class GenerateBlogPostInputSerializer(serializers.Serializer):
    """Input for blog post generation job."""

    topicId = serializers.UUIDField(source="topic_id", required=True, help_text="Topic ID to generate blog post from")
    templateId = serializers.UUIDField(
        source="template_id",
        required=False,
        allow_null=True,
        help_text="Optional content template ID to apply structure and tone guidance",
    )


class GenerateSocialPostsInputSerializer(serializers.Serializer):
    """Input for social posts generation job."""

    blogPostId = serializers.UUIDField(
        source="blog_post_id", required=True, help_text="Blog post ID to generate social posts from"
    )
    platforms = serializers.ListField(
        child=serializers.ChoiceField(choices=["facebook", "instagram", "linkedin", "twitter", "tiktok"]),
        required=False,
        default=["facebook", "instagram", "linkedin"],
        help_text="Target social platforms",
    )


# =============================================================================
# RESPONSE SERIALIZERS
# =============================================================================


class JobCreatedResponseSerializer(serializers.Serializer):
    """Response for job creation."""

    jobId = serializers.UUIDField(help_text="Created job ID")
    status = serializers.CharField(help_text="Job status")
    message = serializers.CharField(help_text="Response message")
