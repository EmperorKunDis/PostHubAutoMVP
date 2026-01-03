"""
Company selectors for PostHub.

Complex read queries for companies.
"""

from django.db import models
from django.db.models import Count, QuerySet

from .models import Company, CompanyStatus


def get_company_by_id(*, company_id: str) -> Company | None:
    """Get company by ID."""
    try:
        return Company.objects.get(id=company_id)
    except Company.DoesNotExist:
        return None


def get_company_by_slug(*, organization, slug: str) -> Company | None:
    """Get company by slug within an organization."""
    try:
        return Company.objects.get(organization=organization, slug=slug)
    except Company.DoesNotExist:
        return None


def get_companies_for_organization(
    *,
    organization,
    status: str | None = None,
) -> QuerySet[Company]:
    """
    Get all companies for an organization.

    Args:
        organization: Organization to filter by
        status: Optional status filter

    Returns:
        QuerySet of companies annotated with persona_count
    """
    qs = Company.objects.filter(organization=organization)
    if status:
        qs = qs.filter(status=status)
    return qs.annotate(persona_count=Count("personas", filter=models.Q(personas__status="active"))).select_related(
        "dna"
    )


def get_active_companies_for_organization(*, organization) -> QuerySet[Company]:
    """Get active companies for an organization."""
    return (
        Company.objects.filter(organization=organization, status=CompanyStatus.ACTIVE)
        .annotate(persona_count=Count("personas", filter=models.Q(personas__status="active")))
        .select_related("dna")
    )


def get_companies_for_supervisor(*, supervisor) -> QuerySet[Company]:
    """Get all companies for a supervisor's organization."""
    if not supervisor.organization:
        return Company.objects.none()
    return get_companies_for_organization(organization=supervisor.organization)


def get_companies_for_marketer(*, marketer) -> QuerySet[Company]:
    """
    Get companies for a marketer's assigned supervisors.

    Args:
        marketer: Marketer user

    Returns:
        QuerySet of companies
    """
    from apps.users.models import User

    supervisor_orgs = User.objects.filter(assigned_marketer=marketer, role="supervisor", is_active=True).values_list(
        "organization_id", flat=True
    )

    return Company.objects.filter(organization_id__in=supervisor_orgs).select_related("organization", "dna")


def get_companies_for_manager(*, manager) -> QuerySet[Company]:
    """
    Get companies for a manager's team.

    Args:
        manager: Manager user

    Returns:
        QuerySet of companies
    """
    from apps.users.models import User

    marketer_ids = User.objects.filter(manager=manager, role="marketer", is_active=True).values_list("id", flat=True)

    supervisor_orgs = User.objects.filter(
        assigned_marketer_id__in=marketer_ids, role="supervisor", is_active=True
    ).values_list("organization_id", flat=True)

    return Company.objects.filter(organization_id__in=supervisor_orgs).select_related("organization", "dna")


def get_all_companies_admin_only() -> QuerySet[Company]:
    """
    Get all companies - ADMIN USE ONLY.

    WARNING: This selector bypasses tenant isolation and returns ALL companies.
    Should only be used by admin/superuser views.
    """
    return Company.objects.all().select_related("organization", "dna")


def get_companies_with_persona_count(*, organization) -> QuerySet[Company]:
    """Get companies annotated with persona count."""
    return (
        Company.objects.filter(organization=organization)
        .annotate(persona_count=Count("personas"))
        .select_related("dna")
    )


def get_companies_in_onboarding(*, organization) -> QuerySet[Company]:
    """Get companies currently in onboarding."""
    return (
        Company.objects.filter(organization=organization, onboarding_completed=False)
        .exclude(status=CompanyStatus.PAUSED)
        .select_related("dna")
    )


def get_company_with_full_context(*, company_id: str) -> Company | None:
    """
    Get company with all related data for AI generation.

    Args:
        company_id: Company ID

    Returns:
        Company with dna and personas prefetched
    """
    try:
        return Company.objects.select_related("dna", "organization").prefetch_related("personas").get(id=company_id)
    except Company.DoesNotExist:
        return None
