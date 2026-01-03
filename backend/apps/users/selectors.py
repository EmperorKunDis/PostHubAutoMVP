"""
User selectors for PostHub.

Complex read queries should be here.
Keep selectors focused on data retrieval without side effects.
"""

from django.db.models import Count, QuerySet

from .models import User, UserRole


def get_user_by_id(*, user_id: str) -> User | None:
    """Get a user by their ID."""
    try:
        return User.objects.get(id=user_id)
    except User.DoesNotExist:
        return None


def get_user_by_email(*, email: str) -> User | None:
    """Get a user by their email."""
    try:
        return User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return None


def get_all_managers() -> QuerySet[User]:
    """Get all active managers."""
    return User.objects.filter(role=UserRole.MANAGER, is_active=True)


def get_all_marketers() -> QuerySet[User]:
    """Get all active marketers."""
    return User.objects.filter(role=UserRole.MARKETER, is_active=True)


def get_marketers_for_manager(*, manager: User) -> QuerySet[User]:
    """Get all marketers under a specific manager."""
    return User.objects.filter(manager=manager, role=UserRole.MARKETER, is_active=True).select_related("manager")


def get_supervisors_for_marketer(*, marketer: User) -> QuerySet[User]:
    """Get all supervisors assigned to a specific marketer."""
    return User.objects.filter(assigned_marketer=marketer, role=UserRole.SUPERVISOR, is_active=True).select_related(
        "organization", "assigned_marketer"
    )


def get_supervisors_for_manager(*, manager: User) -> QuerySet[User]:
    """
    Get all supervisors under a manager's team.
    (All supervisors assigned to any marketer under this manager)
    """
    marketer_ids = User.objects.filter(manager=manager, role=UserRole.MARKETER, is_active=True).values_list(
        "id", flat=True
    )

    return User.objects.filter(
        assigned_marketer_id__in=marketer_ids, role=UserRole.SUPERVISOR, is_active=True
    ).select_related("organization", "assigned_marketer")


def get_marketers_with_workload() -> QuerySet[User]:
    """
    Get all marketers with their supervisor count.
    Ordered by workload (least busy first).
    """
    return (
        User.objects.filter(role=UserRole.MARKETER, is_active=True)
        .annotate(supervisor_count=Count("assigned_supervisors"))
        .order_by("supervisor_count")
    )


def get_unassigned_supervisors() -> QuerySet[User]:
    """Get supervisors without an assigned marketer."""
    return User.objects.filter(role=UserRole.SUPERVISOR, assigned_marketer__isnull=True, is_active=True).select_related(
        "organization"
    )


def get_team_stats_for_manager(*, manager: User) -> dict:
    """
    Get statistics for a manager's team.

    Returns:
        dict with team statistics
    """
    marketers = get_marketers_for_manager(manager=manager)
    marketer_ids = marketers.values_list("id", flat=True)

    supervisor_count = User.objects.filter(
        assigned_marketer_id__in=marketer_ids, role=UserRole.SUPERVISOR, is_active=True
    ).count()

    return {
        "marketer_count": marketers.count(),
        "supervisor_count": supervisor_count,
        "avg_supervisors_per_marketer": (supervisor_count / marketers.count() if marketers.count() > 0 else 0),
    }
