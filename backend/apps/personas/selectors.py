"""
Persona selectors for PostHub.

Complex read queries for personas.
"""

from typing import TYPE_CHECKING
from uuid import UUID

from django.db import models
from django.db.models import QuerySet
from django.shortcuts import get_object_or_404

from .models import Persona, PersonaStatus

if TYPE_CHECKING:
    from apps.companies.models import Company


def get_personas_for_company(
    *,
    company: "Company",
    active_only: bool = False,
    selected_only: bool = False,
    exclude_archived: bool = True,
) -> QuerySet[Persona]:
    """
    Get personas for a company.

    Args:
        company: Company to get personas for
        active_only: Only return active personas
        selected_only: Only return selected personas
        exclude_archived: Exclude archived personas

    Returns:
        QuerySet of personas
    """
    qs = Persona.objects.filter(company=company)

    if active_only:
        qs = qs.filter(status=PersonaStatus.ACTIVE)
    elif exclude_archived:
        qs = qs.exclude(status=PersonaStatus.ARCHIVED)

    if selected_only:
        qs = qs.filter(is_selected=True)

    return qs.select_related("company").order_by("name")


def get_persona_by_id(
    *,
    persona_id: UUID,
    company: "Company",
) -> Persona:
    """
    Get a specific persona by ID, scoped to company.

    Args:
        persona_id: Persona UUID
        company: Company (for tenant isolation)

    Returns:
        Persona instance

    Raises:
        Http404: If persona not found
    """
    return get_object_or_404(Persona.objects.select_related("company"), id=persona_id, company=company)


def get_active_personas_for_company(*, company: "Company") -> QuerySet[Persona]:
    """
    Get all active and selected personas for a company.
    These are the personas that can be used for content generation.

    Args:
        company: Company to get personas for

    Returns:
        QuerySet of active, selected personas
    """
    return (
        Persona.objects.filter(
            company=company,
            status=PersonaStatus.ACTIVE,
            is_selected=True,
        )
        .select_related("company")
        .order_by("name")
    )


def get_draft_personas_for_company(*, company: "Company") -> QuerySet[Persona]:
    """
    Get draft personas awaiting selection.

    Args:
        company: Company to get personas for

    Returns:
        QuerySet of draft personas
    """
    return (
        Persona.objects.filter(
            company=company,
            status=PersonaStatus.DRAFT,
        )
        .select_related("company")
        .order_by("-created_at")
    )


def get_personas_count_for_company(
    *,
    company: "Company",
    status: str | None = None,
) -> int:
    """
    Get count of personas for a company.

    Args:
        company: Company to count personas for
        status: Optional status filter

    Returns:
        Count of personas
    """
    qs = Persona.objects.filter(company=company)
    if status:
        qs = qs.filter(status=status)
    return qs.count()


def search_personas(
    *,
    company: "Company",
    query: str,
) -> QuerySet[Persona]:
    """
    Search personas by name, bio, or expertise.

    Args:
        company: Company to search within
        query: Search query

    Returns:
        QuerySet of matching personas
    """
    return (
        Persona.objects.filter(
            company=company,
        )
        .filter(
            models.Q(name__icontains=query)
            | models.Q(bio__icontains=query)
            | models.Q(expertise_topics__contains=[query])
        )
        .exclude(status=PersonaStatus.ARCHIVED)
        .select_related("company")
        .order_by("name")
    )
