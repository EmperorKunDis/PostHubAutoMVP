"""
Billing selectors for PostHub.

Query functions for billing data.
"""

from typing import Optional

from django.db.models import QuerySet

from apps.organizations.models import Organization

from .models import AddOn, Invoice, OrganizationAddOn, SubscriptionPlan, UsageRecord


def get_all_plans(*, active_only: bool = True) -> QuerySet[SubscriptionPlan]:
    """
    Get all subscription plans.

    Args:
        active_only: If True, only return active plans

    Returns:
        QuerySet of SubscriptionPlan
    """
    qs = SubscriptionPlan.objects.all()
    if active_only:
        qs = qs.filter(is_active=True)
    return qs.order_by("sort_order", "price_monthly")


def get_plan_by_code(*, code: str) -> Optional[SubscriptionPlan]:
    """
    Get a plan by its code.

    Args:
        code: Plan code (basic, pro, ultimate)

    Returns:
        SubscriptionPlan or None
    """
    try:
        return SubscriptionPlan.objects.get(code=code, is_active=True)
    except SubscriptionPlan.DoesNotExist:
        return None


def get_all_addons(*, active_only: bool = True) -> QuerySet[AddOn]:
    """
    Get all available add-ons.

    Args:
        active_only: If True, only return active add-ons

    Returns:
        QuerySet of AddOn
    """
    qs = AddOn.objects.all()
    if active_only:
        qs = qs.filter(is_active=True)
    return qs.order_by("name")


def get_addon_by_code(*, code: str) -> Optional[AddOn]:
    """
    Get an add-on by its code.

    Args:
        code: Add-on code

    Returns:
        AddOn or None
    """
    try:
        return AddOn.objects.get(code=code, is_active=True)
    except AddOn.DoesNotExist:
        return None


def get_organization_addons(
    *,
    organization: Organization,
    active_only: bool = True,
) -> QuerySet[OrganizationAddOn]:
    """
    Get add-ons purchased by an organization.

    Args:
        organization: The organization
        active_only: If True, only return active add-ons

    Returns:
        QuerySet of OrganizationAddOn
    """
    qs = OrganizationAddOn.objects.filter(organization=organization)
    if active_only:
        qs = qs.filter(is_active=True)
    return qs.select_related("addon")


def get_organization_invoices(
    *,
    organization: Organization,
    status: Optional[str] = None,
) -> QuerySet[Invoice]:
    """
    Get invoices for an organization.

    Args:
        organization: The organization
        status: Filter by status (paid, open, etc.)

    Returns:
        QuerySet of Invoice
    """
    qs = Invoice.objects.filter(organization=organization)
    if status:
        qs = qs.filter(status=status)
    return qs.order_by("-invoice_date")


def get_invoice_by_stripe_id(*, stripe_invoice_id: str) -> Optional[Invoice]:
    """
    Get an invoice by Stripe ID.

    Args:
        stripe_invoice_id: Stripe invoice ID

    Returns:
        Invoice or None
    """
    try:
        return Invoice.objects.get(stripe_invoice_id=stripe_invoice_id)
    except Invoice.DoesNotExist:
        return None


def get_organization_total_addon_spend(*, organization: Organization) -> dict:
    """
    Calculate total monthly spend on add-ons.

    Args:
        organization: The organization

    Returns:
        Dict with total_monthly and breakdown
    """
    addons = get_organization_addons(organization=organization)

    total = sum(addon.addon.price_monthly * addon.quantity for addon in addons)

    breakdown = [
        {
            "addon": addon.addon.name,
            "quantity": addon.quantity,
            "price_per_unit": addon.addon.price_monthly,
            "total": addon.addon.price_monthly * addon.quantity,
        }
        for addon in addons
    ]

    return {
        "total_monthly": total,
        "breakdown": breakdown,
    }


def get_current_usage(*, organization: Organization) -> dict:
    """
    Get current usage for an organization.

    Args:
        organization: The organization

    Returns:
        Dict with usage stats
    """
    return {
        "posts_this_month": organization.posts_this_month,
        "max_posts_per_month": organization.max_posts_per_month,
        "posts_remaining": (
            None
            if organization.max_posts_per_month is None
            else organization.max_posts_per_month - organization.posts_this_month
        ),
        "companies_used": organization.companies_count,
        "max_companies": organization.total_company_limit,
        "companies_remaining": organization.total_company_limit - organization.companies_count,
    }


def get_usage_history(
    *,
    organization: Organization,
    limit: int = 12,
) -> QuerySet[UsageRecord]:
    """
    Get usage history for an organization.

    Args:
        organization: The organization
        limit: Number of records to return

    Returns:
        QuerySet of UsageRecord
    """
    return UsageRecord.objects.filter(organization=organization).order_by("-period_start")[:limit]
