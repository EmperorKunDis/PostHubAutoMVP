"""
Organization selectors for PostHub.

Complex read queries for organizations.
"""

from django.db.models import Count, QuerySet

from .models import Organization, SubscriptionStatus


def get_organization_by_id(*, organization_id: str) -> Organization | None:
    """Get organization by ID."""
    try:
        return Organization.objects.get(id=organization_id)
    except Organization.DoesNotExist:
        return None


def get_organization_by_owner(*, owner) -> Organization | None:
    """Get organization by owner user."""
    try:
        return Organization.objects.get(owner=owner)
    except Organization.DoesNotExist:
        return None


def get_organization_by_stripe_customer(*, stripe_customer_id: str) -> Organization | None:
    """Get organization by Stripe customer ID."""
    try:
        return Organization.objects.get(stripe_customer_id=stripe_customer_id)
    except Organization.DoesNotExist:
        return None


def get_organization_by_slug(*, slug: str) -> Organization | None:
    """Get organization by slug."""
    try:
        return Organization.objects.get(slug=slug)
    except Organization.DoesNotExist:
        return None


def get_all_organizations() -> QuerySet[Organization]:
    """Get all organizations."""
    return Organization.objects.all().select_related("owner")


def get_active_organizations() -> QuerySet[Organization]:
    """Get all active organizations (trialing or active subscription)."""
    return Organization.objects.filter(
        subscription_status__in=[
            SubscriptionStatus.TRIALING,
            SubscriptionStatus.ACTIVE,
        ]
    ).select_related("owner")


def get_trialing_organizations() -> QuerySet[Organization]:
    """Get organizations currently in trial."""
    return Organization.objects.filter(subscription_status=SubscriptionStatus.TRIALING).select_related("owner")


def get_expiring_trials(*, days: int = 3) -> QuerySet[Organization]:
    """
    Get organizations with trials expiring soon.

    Args:
        days: Number of days until expiration

    Returns:
        QuerySet of organizations with expiring trials
    """
    from datetime import timedelta

    from django.utils import timezone

    cutoff = timezone.now() + timedelta(days=days)

    return Organization.objects.filter(
        subscription_status=SubscriptionStatus.TRIALING,
        trial_ends_at__lte=cutoff,
        trial_ends_at__gt=timezone.now(),
    ).select_related("owner")


def get_organizations_by_plan(*, plan: str) -> QuerySet[Organization]:
    """Get organizations on a specific plan."""
    return Organization.objects.filter(subscription_plan=plan).select_related("owner")


def get_organizations_with_company_count() -> QuerySet[Organization]:
    """Get organizations annotated with company count."""
    return Organization.objects.annotate(company_count=Count("companies")).select_related("owner")


def get_organization_stats() -> dict:
    """
    Get aggregate statistics for all organizations.

    Returns:
        dict with statistics
    """
    total = Organization.objects.count()
    by_status = dict(
        Organization.objects.values("subscription_status")
        .annotate(count=Count("id"))
        .values_list("subscription_status", "count")
    )
    by_plan = dict(
        Organization.objects.values("subscription_plan")
        .annotate(count=Count("id"))
        .values_list("subscription_plan", "count")
    )

    return {
        "total": total,
        "by_status": by_status,
        "by_plan": by_plan,
        "active": by_status.get(SubscriptionStatus.ACTIVE, 0),
        "trialing": by_status.get(SubscriptionStatus.TRIALING, 0),
        "canceled": by_status.get(SubscriptionStatus.CANCELED, 0),
    }
