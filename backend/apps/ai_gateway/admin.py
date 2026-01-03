"""
Admin configuration for AI Gateway models.
"""

from django.contrib import admin

from apps.ai_gateway.models import AIJob


@admin.register(AIJob)
class AIJobAdmin(admin.ModelAdmin):
    """Admin view for AIJob model."""

    list_display = [
        "id",
        "company",
        "job_type",
        "status",
        "created_by",
        "created_at",
        "completed_at",
        "retry_count",
    ]
    list_filter = [
        "status",
        "job_type",
        "created_at",
        "completed_at",
    ]
    search_fields = [
        "id",
        "company__name",
        "created_by__email",
        "celery_task_id",
    ]
    readonly_fields = [
        "id",
        "created_at",
        "updated_at",
        "started_at",
        "completed_at",
        "celery_task_id",
        "generation_time_seconds",
        "tokens_used",
    ]
    ordering = ["-created_at"]

    fieldsets = (
        ("Job Info", {"fields": ("id", "company", "created_by", "job_type", "status", "priority")}),
        (
            "Input/Output",
            {
                "fields": ("input_data", "output_data"),
                "classes": ("collapse",),
            },
        ),
        (
            "Error Info",
            {
                "fields": ("error_message", "error_details"),
                "classes": ("collapse",),
            },
        ),
        (
            "Timing",
            {
                "fields": ("created_at", "started_at", "completed_at", "generation_time_seconds"),
            },
        ),
        (
            "Retry",
            {
                "fields": ("retry_count", "max_retries"),
            },
        ),
        (
            "Celery",
            {
                "fields": ("celery_task_id", "tokens_used"),
                "classes": ("collapse",),
            },
        ),
    )

    def has_add_permission(self, request):
        """Disable manual creation - jobs should be created via API."""
        return False
