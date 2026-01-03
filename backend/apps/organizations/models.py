"""
Organization model for PostHub.

Organization = Supervisor's account with BILLING.
Each supervisor has ONE organization which contains:
- Stripe subscription
- Company limit based on plan
- Multiple companies (1-3+ depending on tier)
"""

from django.db import models
from django.utils import timezone

from apps.core.models import BaseModel


class SubscriptionStatus(models.TextChoices):
    """Subscription status choices (aligned with Stripe)."""

    TRIALING = "trialing", "Trialing"
    ACTIVE = "active", "Active"
    PAST_DUE = "past_due", "Past Due"
    CANCELED = "canceled", "Canceled"
    UNPAID = "unpaid", "Unpaid"


class SubscriptionPlan(models.TextChoices):
    """Subscription plan tiers."""

    TRIAL = "trial", "Trial"
    BASIC = "basic", "Basic"
    PRO = "pro", "Pro"
    ULTIMATE = "ultimate", "Ultimate"


# Plan limits configuration
PLAN_LIMITS = {
    SubscriptionPlan.TRIAL: {
        "max_companies": 1,
        "max_personas_per_company": 2,
        "max_posts_per_month": 8,
        "platforms": 2,
        "images": False,
        "video": False,
        "trial_days": 14,
        "price_czk": 0,
    },
    SubscriptionPlan.BASIC: {
        "max_companies": 1,
        "max_personas_per_company": 3,
        "max_posts_per_month": 20,
        "platforms": 3,
        "images": False,
        "video": False,
        "trial_days": 0,
        "price_czk": 990,
    },
    SubscriptionPlan.PRO: {
        "max_companies": 2,
        "max_personas_per_company": 6,
        "max_posts_per_month": 50,
        "platforms": 6,
        "images": True,
        "video": False,
        "trial_days": 0,
        "price_czk": 2490,
    },
    SubscriptionPlan.ULTIMATE: {
        "max_companies": 3,
        "max_personas_per_company": 12,
        "max_posts_per_month": None,  # Unlimited
        "platforms": None,  # All
        "images": True,
        "video": True,
        "trial_days": 0,
        "price_czk": 7490,
    },
}

# Add-on prices
ADDON_EXTRA_COMPANY_PRICE_CZK = 1490
ADDON_EXTRA_PERSONAS_PRICE_CZK = 490
ADDON_PRIORITY_QUEUE_PRICE_CZK = 990


class Organization(BaseModel):
    """
    Supervisor's account - contains BILLING.

    This is the primary tenant for billing and user management.
    All companies belong to an organization.
    """

    owner = models.OneToOneField("users.User", on_delete=models.CASCADE, related_name="owned_organization")

    name = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True, db_index=True)

    # Stripe Billing
    stripe_customer_id = models.CharField(max_length=255, blank=True, db_index=True)
    stripe_subscription_id = models.CharField(max_length=255, blank=True)

    # Subscription Status
    subscription_status = models.CharField(
        max_length=20, choices=SubscriptionStatus.choices, default=SubscriptionStatus.TRIALING, db_index=True
    )
    subscription_plan = models.CharField(
        max_length=20, choices=SubscriptionPlan.choices, default=SubscriptionPlan.TRIAL, db_index=True
    )

    # Limits (can be overridden by add-ons)
    max_companies = models.IntegerField(default=1)
    extra_companies_addon = models.IntegerField(default=0)

    # Trial
    trial_started_at = models.DateTimeField(null=True, blank=True)
    trial_ends_at = models.DateTimeField(null=True, blank=True)

    # Usage tracking (for metered billing)
    posts_this_month = models.IntegerField(default=0)
    posts_reset_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "organizations"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["stripe_customer_id"]),
            models.Index(fields=["subscription_status"]),
            models.Index(fields=["subscription_plan"]),
        ]

    def __str__(self):
        return self.name

    @property
    def companies_count(self) -> int:
        """Current number of companies."""
        return self.companies.count()

    @property
    def total_company_limit(self) -> int:
        """Total company limit including add-ons."""
        return self.max_companies + self.extra_companies_addon

    def can_add_company(self) -> bool:
        """Check if organization can add another company."""
        return self.companies_count < self.total_company_limit

    def get_plan_limits(self) -> dict:
        """Get limits for current plan."""
        return PLAN_LIMITS.get(self.subscription_plan, PLAN_LIMITS[SubscriptionPlan.TRIAL])

    @property
    def max_personas_per_company(self) -> int:
        """Get max personas per company for current plan."""
        limits = self.get_plan_limits()
        return limits.get("max_personas_per_company", 2)

    @property
    def max_posts_per_month(self) -> int | None:
        """Get max posts per month (None = unlimited)."""
        limits = self.get_plan_limits()
        return limits.get("max_posts_per_month")

    @property
    def has_image_generation(self) -> bool:
        """Check if plan includes image generation."""
        limits = self.get_plan_limits()
        return limits.get("images", False)

    @property
    def has_video_generation(self) -> bool:
        """Check if plan includes video generation."""
        limits = self.get_plan_limits()
        return limits.get("video", False)

    def is_trial_active(self) -> bool:
        """Check if trial is still active."""
        if self.subscription_status != SubscriptionStatus.TRIALING:
            return False
        if not self.trial_ends_at:
            return False
        return timezone.now() < self.trial_ends_at

    def is_subscription_active(self) -> bool:
        """Check if subscription is active (trial or paid)."""
        return self.subscription_status in [
            SubscriptionStatus.TRIALING,
            SubscriptionStatus.ACTIVE,
        ]

    def can_generate_content(self) -> bool:
        """Check if organization can generate content."""
        if not self.is_subscription_active():
            return False

        # Check post limit
        max_posts = self.max_posts_per_month
        if max_posts is not None and self.posts_this_month >= max_posts:
            return False

        return True

    def increment_post_count(self) -> None:
        """Increment monthly post count."""
        self.posts_this_month += 1
        self.save(update_fields=["posts_this_month"])

    def reset_monthly_posts(self) -> None:
        """Reset monthly post counter."""
        self.posts_this_month = 0
        self.posts_reset_at = timezone.now()
        self.save(update_fields=["posts_this_month", "posts_reset_at"])
