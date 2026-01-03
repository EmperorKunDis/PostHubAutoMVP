"""
Billing models for PostHub.

Models for Stripe subscription management:
- SubscriptionPlan: Plan definitions synced with Stripe
- AddOn: Additional purchasable features
- OrganizationAddOn: Active add-ons for organizations
- Invoice: Invoice history
- WebhookEvent: Stripe webhook event tracking for idempotency
"""

from decimal import Decimal

from django.db import models
from django.utils import timezone

from apps.core.models import BaseModel


class SubscriptionPlan(BaseModel):
    """
    Subscription plan definition - synced with Stripe products.

    Plans:
    - basic: 990 CZK/month, 1 company, 3 personas
    - pro: 2,490 CZK/month, 2 companies, 6 personas
    - ultimate: 7,490 CZK/month, 3 companies, 12 personas
    """

    code = models.CharField(max_length=20, unique=True, db_index=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)

    # Stripe IDs
    stripe_product_id = models.CharField(max_length=100, blank=True)
    stripe_price_monthly = models.CharField(max_length=100, blank=True)
    stripe_price_yearly = models.CharField(max_length=100, blank=True)

    # Prices (for display)
    price_monthly = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    price_yearly = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    currency = models.CharField(max_length=3, default="CZK")

    # Limits
    max_companies = models.IntegerField(default=1)
    max_personas_per_company = models.IntegerField(default=3)
    max_posts_per_month = models.IntegerField(null=True, blank=True)  # null = unlimited
    max_platforms = models.IntegerField(null=True, blank=True)  # null = unlimited

    # Features
    includes_images = models.BooleanField(default=False)
    includes_video = models.BooleanField(default=False)
    priority_queue = models.BooleanField(default=False)

    # Trial
    trial_days = models.IntegerField(default=14)

    # Display order
    sort_order = models.IntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "billing_subscription_plans"
        ordering = ["sort_order", "price_monthly"]

    def __str__(self):
        return f"{self.name} ({self.code})"

    @property
    def yearly_savings_percent(self) -> int:
        """Calculate yearly savings percentage."""
        if self.price_monthly == 0:
            return 0
        expected_yearly = self.price_monthly * 12
        if expected_yearly == 0:
            return 0
        savings = expected_yearly - self.price_yearly
        return int((savings / expected_yearly) * 100)


class AddOn(BaseModel):
    """
    Add-on products for additional features.

    Add-ons:
    - extra_company: Additional company slot (+1,490 CZK/month)
    - extra_personas: Additional personas per company (+490 CZK/month)
    - priority_queue: Priority AI generation queue (+990 CZK/month)
    """

    code = models.CharField(max_length=20, unique=True, db_index=True)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)

    # Stripe IDs
    stripe_product_id = models.CharField(max_length=100, blank=True)
    stripe_price_id = models.CharField(max_length=100, blank=True)

    # Pricing
    price_monthly = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default="CZK")

    # What does it provide?
    provides_extra_companies = models.IntegerField(default=0)  # Number of extra companies
    provides_extra_personas = models.IntegerField(default=0)  # Extra personas per company
    provides_priority_queue = models.BooleanField(default=False)

    # Limits
    max_quantity = models.IntegerField(null=True, blank=True)  # Max units purchasable

    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "billing_addons"
        ordering = ["name"]

    def __str__(self):
        return f"{self.name} ({self.code})"


class OrganizationAddOn(BaseModel):
    """
    Active add-ons for an organization.

    Tracks which add-ons an organization has purchased
    and their quantities.
    """

    organization = models.ForeignKey(
        "organizations.Organization", on_delete=models.CASCADE, related_name="purchased_addons"
    )
    addon = models.ForeignKey(AddOn, on_delete=models.CASCADE, related_name="organization_addons")
    quantity = models.IntegerField(default=1)

    # Stripe reference
    stripe_subscription_item_id = models.CharField(max_length=100, blank=True)

    # Status
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "billing_organization_addons"
        unique_together = ["organization", "addon"]
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.organization.name} - {self.addon.name} x{self.quantity}"

    @property
    def total_monthly_price(self) -> Decimal:
        """Calculate total monthly price for this add-on."""
        return self.addon.price_monthly * self.quantity


class InvoiceStatus(models.TextChoices):
    """Invoice status choices (aligned with Stripe)."""

    DRAFT = "draft", "Draft"
    OPEN = "open", "Open"
    PAID = "paid", "Paid"
    VOID = "void", "Void"
    UNCOLLECTIBLE = "uncollectible", "Uncollectible"


class Invoice(BaseModel):
    """
    Invoice history for an organization.

    Stores completed invoices from Stripe for display
    and record-keeping.
    """

    organization = models.ForeignKey("organizations.Organization", on_delete=models.CASCADE, related_name="invoices")

    # Stripe reference
    stripe_invoice_id = models.CharField(max_length=100, unique=True, db_index=True)
    stripe_subscription_id = models.CharField(max_length=100, blank=True)

    # Invoice details
    number = models.CharField(max_length=100, blank=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=Decimal("0.00"))
    currency = models.CharField(max_length=3, default="CZK")
    status = models.CharField(max_length=20, choices=InvoiceStatus.choices, default=InvoiceStatus.DRAFT)

    # Description
    description = models.TextField(blank=True)

    # URLs
    invoice_url = models.URLField(blank=True)
    invoice_pdf = models.URLField(blank=True)

    # Dates
    invoice_date = models.DateTimeField(default=timezone.now)
    due_date = models.DateTimeField(null=True, blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)

    # Billing period
    period_start = models.DateTimeField(null=True, blank=True)
    period_end = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "billing_invoices"
        ordering = ["-invoice_date"]
        indexes = [
            models.Index(fields=["organization", "status"]),
            models.Index(fields=["stripe_invoice_id"]),
        ]

    def __str__(self):
        return f"Invoice {self.number or self.stripe_invoice_id} - {self.organization.name}"

    @property
    def is_paid(self) -> bool:
        """Check if invoice is paid."""
        return self.status == InvoiceStatus.PAID


class UsageRecord(BaseModel):
    """
    Usage tracking for metered billing.

    Tracks monthly usage of features for billing purposes
    and limit enforcement.
    """

    organization = models.ForeignKey(
        "organizations.Organization", on_delete=models.CASCADE, related_name="usage_records"
    )

    # Period
    period_start = models.DateField(db_index=True)
    period_end = models.DateField()

    # Usage counts
    posts_generated = models.IntegerField(default=0)
    images_generated = models.IntegerField(default=0)
    videos_generated = models.IntegerField(default=0)

    # AI usage
    ai_requests = models.IntegerField(default=0)
    ai_tokens_used = models.BigIntegerField(default=0)

    class Meta:
        db_table = "billing_usage_records"
        unique_together = ["organization", "period_start"]
        ordering = ["-period_start"]

    def __str__(self):
        return f"{self.organization.name} - {self.period_start}"


class WebhookEventStatus(models.TextChoices):
    """Webhook processing status."""

    PENDING = "pending", "Pending"
    PROCESSED = "processed", "Processed"
    FAILED = "failed", "Failed"


class WebhookEvent(BaseModel):
    """
    Stripe webhook event tracking for idempotency.

    Prevents duplicate webhook processing by tracking webhook IDs.
    If Stripe sends the same webhook event multiple times, we only
    process it once.
    """

    webhook_id = models.CharField(max_length=255, unique=True, db_index=True, help_text="Stripe event ID (evt_*)")
    event_type = models.CharField(max_length=100, help_text="Stripe event type (e.g. customer.subscription.created)")
    status = models.CharField(max_length=20, choices=WebhookEventStatus.choices, default=WebhookEventStatus.PENDING)
    payload = models.JSONField(help_text="Full webhook event payload from Stripe")
    processed_at = models.DateTimeField(null=True, blank=True)
    error_message = models.TextField(blank=True)

    class Meta:
        db_table = "billing_webhook_events"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["webhook_id"]),
            models.Index(fields=["event_type", "status"]),
            models.Index(fields=["created_at"]),
        ]

    def __str__(self):
        return f"{self.event_type} ({self.webhook_id}) - {self.status}"

    def mark_processed(self):
        """Mark webhook as successfully processed."""
        self.status = WebhookEventStatus.PROCESSED
        self.processed_at = timezone.now()
        self.save()

    def mark_failed(self, error: str):
        """Mark webhook as failed with error message."""
        self.status = WebhookEventStatus.FAILED
        self.error_message = error
        self.save()
