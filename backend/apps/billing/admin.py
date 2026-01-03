"""
Billing admin configuration for PostHub.

Admin interfaces for managing:
- Subscription Plans
- Add-ons
- Organization Add-ons
- Invoices
"""

from django.contrib import admin
from django.utils.html import format_html

from .models import AddOn, Invoice, OrganizationAddOn, SubscriptionPlan, UsageRecord


@admin.register(SubscriptionPlan)
class SubscriptionPlanAdmin(admin.ModelAdmin):
    """Admin for subscription plans."""

    list_display = [
        "name",
        "code",
        "price_monthly",
        "price_yearly",
        "max_companies",
        "max_personas_per_company",
        "includes_images",
        "includes_video",
        "is_active",
        "sort_order",
    ]
    list_filter = ["is_active", "includes_images", "includes_video"]
    search_fields = ["name", "code"]
    ordering = ["sort_order", "price_monthly"]

    fieldsets = (
        ("Basic Info", {"fields": ("code", "name", "description", "is_active", "sort_order")}),
        (
            "Stripe Integration",
            {
                "fields": (
                    "stripe_product_id",
                    "stripe_price_monthly",
                    "stripe_price_yearly",
                ),
                "classes": ("collapse",),
            },
        ),
        ("Pricing", {"fields": ("price_monthly", "price_yearly", "currency")}),
        (
            "Limits",
            {
                "fields": (
                    "max_companies",
                    "max_personas_per_company",
                    "max_posts_per_month",
                    "max_platforms",
                )
            },
        ),
        ("Features", {"fields": ("includes_images", "includes_video", "priority_queue")}),
        ("Trial", {"fields": ("trial_days",)}),
    )


@admin.register(AddOn)
class AddOnAdmin(admin.ModelAdmin):
    """Admin for add-ons."""

    list_display = [
        "name",
        "code",
        "price_monthly",
        "provides_extra_companies",
        "provides_extra_personas",
        "provides_priority_queue",
        "is_active",
    ]
    list_filter = ["is_active", "provides_priority_queue"]
    search_fields = ["name", "code"]

    fieldsets = (
        ("Basic Info", {"fields": ("code", "name", "description", "is_active")}),
        (
            "Stripe Integration",
            {
                "fields": ("stripe_product_id", "stripe_price_id"),
                "classes": ("collapse",),
            },
        ),
        ("Pricing", {"fields": ("price_monthly", "currency")}),
        (
            "Benefits",
            {
                "fields": (
                    "provides_extra_companies",
                    "provides_extra_personas",
                    "provides_priority_queue",
                )
            },
        ),
        ("Limits", {"fields": ("max_quantity",)}),
    )


@admin.register(OrganizationAddOn)
class OrganizationAddOnAdmin(admin.ModelAdmin):
    """Admin for organization add-ons."""

    list_display = [
        "organization",
        "addon",
        "quantity",
        "total_monthly_price_display",
        "is_active",
        "created_at",
    ]
    list_filter = ["is_active", "addon"]
    search_fields = ["organization__name", "addon__name"]
    raw_id_fields = ["organization"]
    autocomplete_fields = ["addon"]

    def total_monthly_price_display(self, obj):
        return f"{obj.total_monthly_price} {obj.addon.currency}"

    total_monthly_price_display.short_description = "Monthly Price"


@admin.register(Invoice)
class InvoiceAdmin(admin.ModelAdmin):
    """Admin for invoices."""

    list_display = [
        "number",
        "organization",
        "amount",
        "currency",
        "status",
        "invoice_date",
        "invoice_link",
    ]
    list_filter = ["status", "currency"]
    search_fields = ["number", "organization__name", "stripe_invoice_id"]
    raw_id_fields = ["organization"]
    date_hierarchy = "invoice_date"
    ordering = ["-invoice_date"]

    readonly_fields = [
        "stripe_invoice_id",
        "stripe_subscription_id",
        "invoice_url",
        "invoice_pdf",
        "created_at",
        "updated_at",
    ]

    fieldsets = (
        (
            "Invoice Info",
            {
                "fields": (
                    "organization",
                    "number",
                    "description",
                )
            },
        ),
        (
            "Stripe Reference",
            {
                "fields": (
                    "stripe_invoice_id",
                    "stripe_subscription_id",
                ),
                "classes": ("collapse",),
            },
        ),
        ("Amounts", {"fields": ("amount", "amount_paid", "currency", "status")}),
        (
            "Dates",
            {
                "fields": (
                    "invoice_date",
                    "due_date",
                    "paid_at",
                    "period_start",
                    "period_end",
                )
            },
        ),
        ("Links", {"fields": ("invoice_url", "invoice_pdf")}),
        (
            "Timestamps",
            {
                "fields": ("created_at", "updated_at"),
                "classes": ("collapse",),
            },
        ),
    )

    def invoice_link(self, obj):
        if obj.invoice_url:
            return format_html('<a href="{}" target="_blank">View Invoice</a>', obj.invoice_url)
        return "-"

    invoice_link.short_description = "Invoice"


@admin.register(UsageRecord)
class UsageRecordAdmin(admin.ModelAdmin):
    """Admin for usage records."""

    list_display = [
        "organization",
        "period_start",
        "period_end",
        "posts_generated",
        "images_generated",
        "videos_generated",
        "ai_requests",
    ]
    list_filter = ["period_start"]
    search_fields = ["organization__name"]
    raw_id_fields = ["organization"]
    date_hierarchy = "period_start"
    ordering = ["-period_start"]

    readonly_fields = ["created_at", "updated_at"]
