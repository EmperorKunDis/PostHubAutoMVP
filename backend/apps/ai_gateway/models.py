"""
AI Gateway models for PostHub.

AIJob tracks all AI generation jobs with status, input/output, and retry logic.

CRITICAL: AIJob belongs to COMPANY (content tenant), not Organization!
"""

from django.db import models
from django.utils import timezone

from apps.core.models import BaseModel


class JobStatus(models.TextChoices):
    """AI job status choices."""

    PENDING = "pending", "Pending"
    PROCESSING = "processing", "Processing"
    COMPLETED = "completed", "Completed"
    FAILED = "failed", "Failed"
    CANCELLED = "cancelled", "Cancelled"


class JobType(models.TextChoices):
    """AI job type choices."""

    SCRAPE_DNA = "scrape_dna", "Scrape Company DNA"
    GENERATE_PERSONAS = "generate_personas", "Generate Personas"
    GENERATE_TOPICS = "generate_topics", "Generate Topics"
    GENERATE_BLOGPOST = "generate_blogpost", "Generate Blog Post"
    GENERATE_SOCIAL = "generate_social", "Generate Social Posts"
    GENERATE_IMAGE = "generate_image", "Generate Image"
    GENERATE_VIDEO = "generate_video", "Generate Video"


class AIJob(BaseModel):
    """
    Tracks AI generation jobs.

    All AI operations are async via Celery. This model tracks:
    - Job status and progress
    - Input/output data
    - Retry count and error handling
    - Celery task ID for monitoring
    """

    company = models.ForeignKey(
        "companies.Company", on_delete=models.CASCADE, related_name="ai_jobs", help_text="Company this job belongs to"
    )
    created_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_ai_jobs",
        help_text="User who triggered this job",
    )

    # Job type and status
    job_type = models.CharField(max_length=30, choices=JobType.choices, db_index=True, help_text="Type of AI job")
    status = models.CharField(
        max_length=20,
        choices=JobStatus.choices,
        default=JobStatus.PENDING,
        db_index=True,
        help_text="Current job status",
    )

    # Input data (parameters for AI generation)
    input_data = models.JSONField(default=dict, help_text="Input parameters for AI generation")

    # Output data (results from AI)
    output_data = models.JSONField(default=dict, blank=True, help_text="Output data from AI generation")

    # Error tracking
    error_message = models.TextField(blank=True, help_text="Error message if job failed")
    error_details = models.JSONField(default=dict, blank=True, help_text="Detailed error information")

    # Timing
    started_at = models.DateTimeField(null=True, blank=True, help_text="When job started processing")
    completed_at = models.DateTimeField(null=True, blank=True, help_text="When job completed or failed")

    # Retry logic
    retry_count = models.IntegerField(default=0, help_text="Number of retry attempts")
    max_retries = models.IntegerField(default=3, help_text="Maximum retry attempts")

    # Celery task tracking
    celery_task_id = models.CharField(max_length=255, blank=True, help_text="Celery task ID for monitoring")

    # Priority (for queue routing)
    priority = models.IntegerField(default=5, help_text="Job priority (1=low, 10=high)")

    # Progress tracking (0-100)
    progress = models.IntegerField(default=0, help_text="Job progress percentage (0-100)")
    progress_message = models.CharField(max_length=255, blank=True, help_text="Current progress step message")

    # Usage tracking for billing
    tokens_used = models.IntegerField(default=0, help_text="AI tokens consumed")
    generation_time_seconds = models.FloatField(null=True, blank=True, help_text="Time taken for generation")

    class Meta:
        db_table = "ai_jobs"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["company", "status"]),
            models.Index(fields=["company", "job_type"]),
            models.Index(fields=["company", "created_at"]),
            models.Index(fields=["status", "created_at"]),
            models.Index(fields=["celery_task_id"]),
        ]

    def __str__(self):
        return f"{self.get_job_type_display()} - {self.status} ({self.company.name})"

    def mark_processing(self):
        """Mark job as processing."""
        self.status = JobStatus.PROCESSING
        self.started_at = timezone.now()
        self.save(update_fields=["status", "started_at", "updated_at", "celery_task_id"])

    def mark_completed(self, output_data: dict, tokens_used: int = 0):
        """Mark job as completed with output data."""
        now = timezone.now()
        self.status = JobStatus.COMPLETED
        self.output_data = output_data
        self.completed_at = now
        self.tokens_used = tokens_used
        if self.started_at:
            self.generation_time_seconds = (now - self.started_at).total_seconds()
        self.save(
            update_fields=[
                "status",
                "output_data",
                "completed_at",
                "tokens_used",
                "generation_time_seconds",
                "updated_at",
            ]
        )

    def mark_failed(self, error_message: str, error_details: dict = None):
        """Mark job as failed with error info."""
        self.status = JobStatus.FAILED
        self.error_message = error_message
        self.error_details = error_details or {}
        self.completed_at = timezone.now()
        self.save(update_fields=["status", "error_message", "error_details", "completed_at", "updated_at"])

    def mark_cancelled(self):
        """Mark job as cancelled."""
        self.status = JobStatus.CANCELLED
        self.completed_at = timezone.now()
        self.save(update_fields=["status", "completed_at", "updated_at"])

    def increment_retry(self):
        """Increment retry count."""
        self.retry_count += 1
        self.save(update_fields=["retry_count", "updated_at"])

    def update_progress(self, progress: int, message: str = ""):
        """Update job progress percentage and message.

        Args:
            progress: Progress percentage (0-100)
            message: Optional progress step description
        """
        self.progress = max(0, min(100, progress))
        if message:
            self.progress_message = message[:255]
        self.save(update_fields=["progress", "progress_message", "updated_at"])

    @property
    def can_retry(self) -> bool:
        """Check if job can be retried."""
        return self.retry_count < self.max_retries

    @property
    def is_finished(self) -> bool:
        """Check if job is finished (completed, failed, or cancelled)."""
        return self.status in [JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED]

    @property
    def duration_seconds(self) -> float | None:
        """Get job duration in seconds."""
        if self.started_at and self.completed_at:
            return (self.completed_at - self.started_at).total_seconds()
        return None

    def get_queue_name(self) -> str:
        """Get the appropriate Celery queue for this job."""
        if self.priority >= 8:
            return "ai_priority"
        return "ai_jobs"
