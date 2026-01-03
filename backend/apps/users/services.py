"""
User services for PostHub.

Business logic for user management should be here.
Views should be thin - only routing and validation.
"""

from django.db import transaction

from .models import User, UserRole


def supervisor_register(
    *, email: str, password: str, first_name: str = "", last_name: str = "", organization_name: str = ""
) -> User:
    """
    Register a new supervisor.

    Creates:
    - User with role=supervisor
    - Organization with trial subscription
    - Auto-assigns to least busy marketer (if available)

    Args:
        email: User's email address
        password: User's password
        first_name: User's first name
        last_name: User's last name
        organization_name: Optional organization name

    Returns:
        Created User instance
    """
    from apps.organizations.services import organization_create

    with transaction.atomic():
        # Create user
        user = User.objects.create_user(
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
            role=UserRole.SUPERVISOR,
        )

        # Create organization for the user
        if not organization_name:
            # Use email domain as organization name
            organization_name = email.split("@")[0].title()

        organization = organization_create(
            owner=user,
            name=organization_name,
        )

        # Link user to organization
        user.organization = organization
        user.save(update_fields=["organization"])

        # Auto-assign to marketer (if any available)
        auto_assign_supervisor_to_marketer(supervisor=user)

        return user


def auto_assign_supervisor_to_marketer(*, supervisor: User) -> User | None:
    """
    Auto-assign a supervisor to the least busy marketer.

    Args:
        supervisor: The supervisor to assign

    Returns:
        The assigned marketer, or None if no marketers available
    """
    marketers = User.objects.get_available_marketers()
    if marketers.exists():
        marketer = marketers.first()
        supervisor.assigned_marketer = marketer
        supervisor.save(update_fields=["assigned_marketer"])
        return marketer
    return None


def reassign_supervisor(*, supervisor: User, marketer: User) -> User:
    """
    Reassign a supervisor to a different marketer.

    Args:
        supervisor: The supervisor to reassign
        marketer: The new marketer

    Returns:
        Updated supervisor
    """
    if marketer.role != UserRole.MARKETER:
        raise ValueError("Target user is not a marketer")

    # Store old marketer for notifications
    old_marketer = supervisor.assigned_marketer
    supervisor.assigned_marketer = marketer
    supervisor.save(update_fields=["assigned_marketer"])

    # Send notifications to old and new marketer
    from apps.core.emails import send_marketer_assignment_notification

    send_marketer_assignment_notification.delay(
        supervisor_id=str(supervisor.id),
        new_marketer_id=str(marketer.id),
        old_marketer_id=str(old_marketer.id) if old_marketer else None,
    )

    return supervisor


def marketer_create(
    *, email: str, password: str, first_name: str = "", last_name: str = "", manager: User | None = None
) -> User:
    """
    Create a new marketer.

    Args:
        email: Marketer's email
        password: Marketer's password
        first_name: First name
        last_name: Last name
        manager: The manager this marketer reports to

    Returns:
        Created User instance
    """
    user = User.objects.create_user(
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
        role=UserRole.MARKETER,
        manager=manager,
    )

    # Send welcome email
    from apps.core.emails import send_welcome_email

    send_welcome_email.delay(str(user.id))

    return user


def manager_create(*, email: str, password: str, first_name: str = "", last_name: str = "") -> User:
    """
    Create a new manager.

    Args:
        email: Manager's email
        password: Manager's password
        first_name: First name
        last_name: Last name

    Returns:
        Created User instance
    """
    user = User.objects.create_user(
        email=email,
        password=password,
        first_name=first_name,
        last_name=last_name,
        role=UserRole.MANAGER,
    )

    # Send welcome email
    from apps.core.emails import send_welcome_email

    send_welcome_email.delay(str(user.id))

    return user


def redistribute_supervisors_from_marketer(*, marketer: User) -> int:
    """
    Redistribute all supervisors from a marketer to other marketers.
    Used when a marketer leaves or is deactivated.

    Args:
        marketer: The marketer whose supervisors need redistribution

    Returns:
        Number of supervisors redistributed
    """
    supervisors = User.objects.get_supervisors_for_marketer(marketer)
    count = 0

    with transaction.atomic():
        for supervisor in supervisors:
            # Find next available marketer (excluding current)
            available = User.objects.get_available_marketers().exclude(id=marketer.id)
            if available.exists():
                new_marketer = available.first()
                supervisor.assigned_marketer = new_marketer
                supervisor.save(update_fields=["assigned_marketer"])
                count += 1

    return count


def user_update(*, user: User, first_name: str | None = None, last_name: str | None = None) -> User:
    """
    Update user profile.

    Args:
        user: User to update
        first_name: New first name (optional)
        last_name: New last name (optional)

    Returns:
        Updated user
    """
    update_fields = []

    if first_name is not None:
        user.first_name = first_name
        update_fields.append("first_name")

    if last_name is not None:
        user.last_name = last_name
        update_fields.append("last_name")

    if update_fields:
        user.save(update_fields=update_fields)

    return user
