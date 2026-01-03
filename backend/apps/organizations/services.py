"""
Organization services for PostHub.

Business logic for organization management.
"""

from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from django.utils.text import slugify

from .models import PLAN_LIMITS, Organization, SubscriptionPlan, SubscriptionStatus


def organization_create(
    *,
    owner,  # User instance
    name: str,
    subscription_plan: str = SubscriptionPlan.TRIAL,
) -> Organization:
    """
    Create a new organization for a supervisor.

    Args:
        owner: The supervisor user who owns this organization
        name: Organization name
        subscription_plan: Initial plan (default: trial)

    Returns:
        Created Organization instance
    """
    # Generate unique slug
    base_slug = slugify(name)
    slug = base_slug
    counter = 1
    while Organization.objects.filter(slug=slug).exists():
        slug = f"{base_slug}-{counter}"
        counter += 1

    # Get plan limits
    plan_limits = PLAN_LIMITS.get(subscription_plan, PLAN_LIMITS[SubscriptionPlan.TRIAL])

    # Calculate trial dates
    trial_started_at = None
    trial_ends_at = None
    if subscription_plan == SubscriptionPlan.TRIAL:
        trial_started_at = timezone.now()
        trial_days = plan_limits.get("trial_days", 14)
        trial_ends_at = trial_started_at + timedelta(days=trial_days)

    # Determine initial status based on plan
    initial_status = (
        SubscriptionStatus.TRIALING if subscription_plan == SubscriptionPlan.TRIAL else SubscriptionStatus.ACTIVE
    )

    organization = Organization.objects.create(
        owner=owner,
        name=name,
        slug=slug,
        subscription_status=initial_status,
        subscription_plan=subscription_plan,
        max_companies=plan_limits.get("max_companies", 1),
        trial_started_at=trial_started_at,
        trial_ends_at=trial_ends_at,
        posts_reset_at=timezone.now(),
    )

    return organization


def organization_update(
    *,
    organization: Organization,
    name: str | None = None,
) -> Organization:
    """
    Update organization details.

    Args:
        organization: Organization to update
        name: New name (optional)

    Returns:
        Updated organization
    """
    update_fields = []

    if name is not None:
        organization.name = name
        update_fields.append("name")

    if update_fields:
        organization.save(update_fields=update_fields)

    return organization


def organization_upgrade_plan(
    *,
    organization: Organization,
    new_plan: str,
) -> Organization:
    """
    Upgrade organization to a new plan.

    Note: This should be called after successful Stripe payment.
    Stripe webhooks handle the actual subscription state.

    Args:
        organization: Organization to upgrade
        new_plan: New subscription plan

    Returns:
        Updated organization
    """
    plan_limits = PLAN_LIMITS.get(new_plan)
    if not plan_limits:
        raise ValueError(f"Invalid plan: {new_plan}")

    with transaction.atomic():
        organization.subscription_plan = new_plan
        organization.max_companies = plan_limits.get("max_companies", 1)

        # If upgrading from trial, mark as active
        if organization.subscription_status == SubscriptionStatus.TRIALING:
            organization.subscription_status = SubscriptionStatus.ACTIVE

        organization.save(
            update_fields=[
                "subscription_plan",
                "max_companies",
                "subscription_status",
            ]
        )

    return organization


def organization_add_extra_company_addon(
    *,
    organization: Organization,
    quantity: int = 1,
) -> Organization:
    """
    Add extra company add-on to organization.

    Note: Should be called after successful Stripe payment.

    Args:
        organization: Organization to add add-on to
        quantity: Number of extra companies to add

    Returns:
        Updated organization
    """
    organization.extra_companies_addon += quantity
    organization.save(update_fields=["extra_companies_addon"])
    return organization


def organization_update_stripe_customer(
    *,
    organization: Organization,
    stripe_customer_id: str,
) -> Organization:
    """
    Update Stripe customer ID.

    Called when creating Stripe customer for first time.

    Args:
        organization: Organization to update
        stripe_customer_id: Stripe customer ID

    Returns:
        Updated organization
    """
    organization.stripe_customer_id = stripe_customer_id
    organization.save(update_fields=["stripe_customer_id"])
    return organization


def organization_update_subscription(
    *,
    organization: Organization,
    stripe_subscription_id: str,
    status: str,
    plan: str | None = None,
) -> Organization:
    """
    Update subscription status from Stripe webhook.

    Args:
        organization: Organization to update
        stripe_subscription_id: Stripe subscription ID
        status: New subscription status
        plan: New plan (optional, if plan changed)

    Returns:
        Updated organization
    """
    update_fields = ["stripe_subscription_id", "subscription_status"]

    organization.stripe_subscription_id = stripe_subscription_id
    organization.subscription_status = status

    if plan:
        organization.subscription_plan = plan
        plan_limits = PLAN_LIMITS.get(plan, {})
        organization.max_companies = plan_limits.get("max_companies", 1)
        update_fields.extend(["subscription_plan", "max_companies"])

    organization.save(update_fields=update_fields)
    return organization


def organization_cancel_subscription(
    *,
    organization: Organization,
) -> Organization:
    """
    Cancel organization subscription.

    Note: Should be called from Stripe webhook.

    Args:
        organization: Organization to cancel

    Returns:
        Updated organization
    """
    organization.subscription_status = SubscriptionStatus.CANCELED
    organization.save(update_fields=["subscription_status"])
    return organization


def check_and_expire_trials() -> int:
    """
    Check for expired trials and update their status.

    Should be called periodically (e.g., via Celery beat).

    Returns:
        Number of trials expired
    """
    now = timezone.now()

    expired = Organization.objects.filter(
        subscription_status=SubscriptionStatus.TRIALING,
        trial_ends_at__lt=now,
    )

    count = expired.count()
    expired.update(subscription_status=SubscriptionStatus.CANCELED)

    return count


def reset_monthly_post_counters() -> int:
    """
    Reset monthly post counters for all organizations.

    Should be called at the beginning of each month via Celery beat.

    Returns:
        Number of organizations reset
    """
    count = Organization.objects.filter(
        subscription_status__in=[SubscriptionStatus.TRIALING, SubscriptionStatus.ACTIVE]
    ).update(posts_this_month=0, posts_reset_at=timezone.now())

    return count
