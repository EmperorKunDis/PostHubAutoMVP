"""
Selectors for AI Gateway.

Query logic for AIJob retrieval with tenant isolation.
"""

from typing import Optional
from uuid import UUID

from django.db.models import QuerySet

from apps.ai_gateway.models import AIJob, JobStatus
from apps.companies.models import Company
from apps.organizations.models import Organization


def get_jobs_for_company(
    *,
    company: Company,
    status: Optional[str] = None,
    job_type: Optional[str] = None,
    limit: int = 50,
) -> QuerySet[AIJob]:
    """
    Get AI jobs for a specific company.

    Args:
        company: Company to filter by
        status: Optional status filter
        job_type: Optional job type filter
        limit: Maximum number of jobs to return

    Returns:
        QuerySet of AIJob objects
    """
    qs = AIJob.objects.filter(company=company).select_related("company", "created_by")

    if status:
        qs = qs.filter(status=status)

    if job_type:
        qs = qs.filter(job_type=job_type)

    return qs[:limit]


def get_jobs_for_organization(
    *,
    organization: Organization,
    status: Optional[str] = None,
    job_type: Optional[str] = None,
    limit: int = 100,
) -> QuerySet[AIJob]:
    """
    Get AI jobs for all companies in an organization.

    Args:
        organization: Organization to filter by
        status: Optional status filter
        job_type: Optional job type filter
        limit: Maximum number of jobs to return

    Returns:
        QuerySet of AIJob objects
    """
    qs = AIJob.objects.filter(company__organization=organization).select_related("company", "created_by")

    if status:
        qs = qs.filter(status=status)

    if job_type:
        qs = qs.filter(job_type=job_type)

    return qs[:limit]


def get_job_by_id(
    *,
    job_id: UUID,
    company: Optional[Company] = None,
    organization: Optional[Organization] = None,
) -> Optional[AIJob]:
    """
    Get a specific job by ID with optional tenant filtering.

    Args:
        job_id: Job UUID
        company: Optional company filter for tenant isolation
        organization: Optional organization filter for tenant isolation

    Returns:
        AIJob instance or None
    """
    qs = AIJob.objects.select_related("company", "company__organization", "created_by")

    if company:
        qs = qs.filter(company=company)
    elif organization:
        qs = qs.filter(company__organization=organization)

    try:
        return qs.get(id=job_id)
    except AIJob.DoesNotExist:
        return None


def get_pending_jobs_for_company(*, company: Company) -> QuerySet[AIJob]:
    """
    Get all pending jobs for a company.

    Args:
        company: Company to filter by

    Returns:
        QuerySet of pending AIJob objects
    """
    return AIJob.objects.filter(company=company, status__in=[JobStatus.PENDING, JobStatus.PROCESSING]).select_related(
        "company"
    )


def get_failed_jobs_for_retry(*, company: Company) -> QuerySet[AIJob]:
    """
    Get failed jobs that can be retried.

    Args:
        company: Company to filter by

    Returns:
        QuerySet of retryable failed AIJob objects
    """
    from django.db.models import F

    return AIJob.objects.filter(
        company=company,
        status=JobStatus.FAILED,
        retry_count__lt=F("max_retries"),
    ).select_related("company")


def get_job_stats_for_company(*, company: Company) -> dict:
    """
    Get job statistics for a company.

    Args:
        company: Company to get stats for

    Returns:
        Dictionary with job counts by status
    """
    from django.db.models import Count

    stats = AIJob.objects.filter(company=company).values("status").annotate(count=Count("id"))

    result = {
        "total": 0,
        "pending": 0,
        "processing": 0,
        "completed": 0,
        "failed": 0,
        "cancelled": 0,
    }

    for stat in stats:
        result[stat["status"]] = stat["count"]
        result["total"] += stat["count"]

    return result
