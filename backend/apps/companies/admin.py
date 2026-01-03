"""
Django admin configuration for companies app.
"""

from django.contrib import admin

from .models import Company, CompanyDNA


class CompanyDNAInline(admin.StackedInline):
    """Inline admin for CompanyDNA."""

    model = CompanyDNA
    can_delete = False
    extra = 0


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    """Admin for Company model."""

    list_display = (
        "name",
        "organization",
        "status",
        "industry",
        "onboarding_completed",
        "personas_count",
        "created_at",
    )
    list_filter = ("status", "onboarding_completed", "industry", "created_at")
    search_fields = ("name", "slug", "organization__name", "website")
    ordering = ("-created_at",)
    readonly_fields = ("id", "slug", "created_at", "updated_at", "personas_count")

    fieldsets = (
        (None, {"fields": ("id", "organization", "name", "slug", "status")}),
        (
            "Details",
            {
                "fields": (
                    "website",
                    "industry",
                    "description",
                    "address",
                    "city",
                    "country",
                    "email",
                    "phone",
                )
            },
        ),
        ("Settings", {"fields": ("default_language", "timezone")}),
        (
            "Social",
            {
                "fields": (
                    "facebook_url",
                    "instagram_url",
                    "linkedin_url",
                    "twitter_url",
                )
            },
        ),
        ("Onboarding", {"fields": ("onboarding_completed", "onboarding_step", "google_place_id")}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )

    inlines = [CompanyDNAInline]

    def personas_count(self, obj):
        return obj.personas_count

    personas_count.short_description = "Personas"


@admin.register(CompanyDNA)
class CompanyDNAAdmin(admin.ModelAdmin):
    """Admin for CompanyDNA model."""

    list_display = ("company", "created_at", "updated_at")
    search_fields = ("company__name",)
    ordering = ("-created_at",)
    readonly_fields = ("id", "created_at", "updated_at")

    fieldsets = (
        (None, {"fields": ("id", "company")}),
        ("Brand", {"fields": ("mission", "vision", "values", "usp", "tagline")}),
        (
            "Audience",
            {
                "fields": (
                    "target_audience",
                    "audience_pain_points",
                    "audience_desires",
                )
            },
        ),
        (
            "Tone",
            {
                "fields": (
                    "tone_formal_casual",
                    "tone_serious_playful",
                    "tone_respectful_irreverent",
                    "tone_matter_of_fact_enthusiastic",
                )
            },
        ),
        ("Language", {"fields": ("preferred_words", "avoided_words")}),
        ("Content", {"fields": ("content_themes", "industry_topics", "hashtags")}),
        (
            "Visual",
            {
                "fields": (
                    "primary_color",
                    "secondary_color",
                    "accent_color",
                    "logo_url",
                    "brand_fonts",
                )
            },
        ),
        ("Competitors", {"fields": ("competitors",)}),
        ("AI", {"fields": ("ai_instructions",)}),
        ("Scraped", {"fields": ("scraped_from_url", "scraped_at")}),
        ("Timestamps", {"fields": ("created_at", "updated_at")}),
    )
