"""
Django admin configuration for organizations app.
"""

from django.contrib import admin

from .models import Organization


@admin.register(Organization)
class OrganizationAdmin(admin.ModelAdmin):
    """Admin for Organization model."""

    list_display = (
        "name",
        "owner",
        "subscription_plan",
        "subscription_status",
        "companies_count",
        "max_companies",
        "trial_ends_at",
        "created_at",
    )
    list_filter = ("subscription_plan", "subscription_status", "created_at")
    search_fields = ("name", "slug", "owner__email", "stripe_customer_id")
    ordering = ("-created_at",)
    readonly_fields = ("id", "slug", "created_at", "updated_at", "companies_count")

    fieldsets = (
        (None, {"fields": ("id", "name", "slug", "owner")}),
        (
            "Subscription",
            {
                "fields": (
                    "subscription_status",
                    "subscription_plan",
                    "max_companies",
                    "extra_companies_addon",
                )
            },
        ),
        ("Stripe", {"fields": ("stripe_customer_id", "stripe_subscription_id")}),
        ("Trial", {"fields": ("trial_started_at", "trial_ends_at")}),
        ("Usage", {"fields": ("posts_this_month", "posts_reset_at")}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    def companies_count(self, obj):
        return obj.companies_count

    companies_count.short_description = "Companies"
