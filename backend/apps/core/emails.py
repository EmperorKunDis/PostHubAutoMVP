"""
Email notification tasks for PostHub.

Handles all async email notifications via Celery.
Uses Django's email backend for sending.
"""

import logging

from django.conf import settings
from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string

from celery import shared_task

logger = logging.getLogger(__name__)

# Default from email
DEFAULT_FROM_EMAIL = getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@posthub.work")


def _send_email(
    subject: str,
    template_name: str,
    context: dict,
    to_emails: list[str],
    from_email: str | None = None,
) -> bool:
    """
    Send an email using a template.

    Args:
        subject: Email subject
        template_name: Template name (without .html/.txt extension)
        context: Template context
        to_emails: List of recipient emails
        from_email: Sender email (optional)

    Returns:
        True if email was sent successfully
    """
    if not to_emails:
        logger.warning(f"No recipients for email: {subject}")
        return False

    from_email = from_email or DEFAULT_FROM_EMAIL

    # Render templates
    html_content = render_to_string(f"emails/{template_name}.html", context)
    text_content = render_to_string(f"emails/{template_name}.txt", context)

    msg = EmailMultiAlternatives(
        subject=subject,
        body=text_content,
        from_email=from_email,
        to=to_emails,
    )
    msg.attach_alternative(html_content, "text/html")

    try:
        msg.send(fail_silently=False)
        logger.info(f"Email sent: {subject} to {to_emails}")
        return True
    except Exception as e:
        logger.error(f"Failed to send email: {subject} - {e}")
        return False


# =============================================================================
# BILLING NOTIFICATION TASKS
# =============================================================================


@shared_task(queue="quick", max_retries=3, default_retry_delay=60)
def send_payment_failed_email(organization_id: str) -> dict:
    """
    Send payment failed notification email.

    Args:
        organization_id: UUID of the organization

    Returns:
        Dict with send status
    """
    from apps.organizations.models import Organization
    from apps.users.models import User

    try:
        organization = Organization.objects.get(id=organization_id)
    except Organization.DoesNotExist:
        logger.error(f"Organization not found: {organization_id}")
        return {"sent": False, "error": "Organization not found"}

    # Get organization owner/admin
    owner = User.objects.filter(
        organization=organization,
        is_active=True,
    ).first()

    if not owner:
        logger.warning(f"No owner found for organization: {organization_id}")
        return {"sent": False, "error": "No owner found"}

    context = {
        "organization_name": organization.name,
        "user_name": owner.first_name or owner.email,
        "billing_url": f"{settings.FRONTEND_URL}/settings/billing",
    }

    success = _send_email(
        subject="Payment Failed - Action Required",
        template_name="payment_failed",
        context=context,
        to_emails=[owner.email],
    )

    return {"sent": success, "email": owner.email}


@shared_task(queue="quick", max_retries=3, default_retry_delay=60)
def send_subscription_canceled_email(organization_id: str) -> dict:
    """
    Send subscription canceled notification email.

    Args:
        organization_id: UUID of the organization

    Returns:
        Dict with send status
    """
    from apps.organizations.models import Organization
    from apps.users.models import User

    try:
        organization = Organization.objects.get(id=organization_id)
    except Organization.DoesNotExist:
        logger.error(f"Organization not found: {organization_id}")
        return {"sent": False, "error": "Organization not found"}

    owner = User.objects.filter(
        organization=organization,
        is_active=True,
    ).first()

    if not owner:
        return {"sent": False, "error": "No owner found"}

    context = {
        "organization_name": organization.name,
        "user_name": owner.first_name or owner.email,
        "resubscribe_url": f"{settings.FRONTEND_URL}/pricing",
    }

    success = _send_email(
        subject="Your PostHub Subscription Has Been Canceled",
        template_name="subscription_canceled",
        context=context,
        to_emails=[owner.email],
    )

    return {"sent": success, "email": owner.email}


@shared_task(queue="quick", max_retries=3, default_retry_delay=60)
def send_trial_ending_email(organization_id: str) -> dict:
    """
    Send trial ending notification email.

    Args:
        organization_id: UUID of the organization

    Returns:
        Dict with send status
    """
    from apps.organizations.models import Organization
    from apps.users.models import User

    try:
        organization = Organization.objects.get(id=organization_id)
    except Organization.DoesNotExist:
        logger.error(f"Organization not found: {organization_id}")
        return {"sent": False, "error": "Organization not found"}

    owner = User.objects.filter(
        organization=organization,
        is_active=True,
    ).first()

    if not owner:
        return {"sent": False, "error": "No owner found"}

    context = {
        "organization_name": organization.name,
        "user_name": owner.first_name or owner.email,
        "upgrade_url": f"{settings.FRONTEND_URL}/pricing",
        "trial_end_days": 3,
    }

    success = _send_email(
        subject="Your PostHub Trial Ends in 3 Days",
        template_name="trial_ending",
        context=context,
        to_emails=[owner.email],
    )

    return {"sent": success, "email": owner.email}


# =============================================================================
# USER NOTIFICATION TASKS
# =============================================================================


@shared_task(queue="quick", max_retries=3, default_retry_delay=60)
def send_welcome_email(user_id: str) -> dict:
    """
    Send welcome email to new user.

    Args:
        user_id: UUID of the user

    Returns:
        Dict with send status
    """
    from apps.users.models import User

    try:
        user = User.objects.get(id=user_id)
    except User.DoesNotExist:
        logger.error(f"User not found: {user_id}")
        return {"sent": False, "error": "User not found"}

    context = {
        "user_name": user.first_name or user.email,
        "login_url": f"{settings.FRONTEND_URL}/auth/login",
        "getting_started_url": f"{settings.FRONTEND_URL}/docs/getting-started",
    }

    success = _send_email(
        subject="Welcome to PostHub!",
        template_name="welcome",
        context=context,
        to_emails=[user.email],
    )

    return {"sent": success, "email": user.email}


@shared_task(queue="quick", max_retries=3, default_retry_delay=60)
def send_marketer_assignment_notification(
    supervisor_id: str,
    new_marketer_id: str,
    old_marketer_id: str | None = None,
) -> dict:
    """
    Send notifications when supervisor is assigned to a new marketer.

    Args:
        supervisor_id: UUID of the supervisor
        new_marketer_id: UUID of the new marketer
        old_marketer_id: UUID of the old marketer (optional)

    Returns:
        Dict with send status
    """
    from apps.users.models import User

    try:
        supervisor = User.objects.get(id=supervisor_id)
        new_marketer = User.objects.get(id=new_marketer_id)
    except User.DoesNotExist as e:
        logger.error(f"User not found: {e}")
        return {"sent": False, "error": "User not found"}

    sent_to = []

    # Notify new marketer
    context = {
        "marketer_name": new_marketer.first_name or new_marketer.email,
        "supervisor_name": supervisor.full_name or supervisor.email,
        "supervisor_email": supervisor.email,
        "organization_name": supervisor.organization.name if supervisor.organization else "N/A",
    }

    if _send_email(
        subject=f"New Supervisor Assigned: {supervisor.full_name or supervisor.email}",
        template_name="marketer_new_assignment",
        context=context,
        to_emails=[new_marketer.email],
    ):
        sent_to.append(new_marketer.email)

    # Notify old marketer if exists
    if old_marketer_id:
        try:
            old_marketer = User.objects.get(id=old_marketer_id)
            context = {
                "marketer_name": old_marketer.first_name or old_marketer.email,
                "supervisor_name": supervisor.full_name or supervisor.email,
            }

            if _send_email(
                subject=f"Supervisor Reassigned: {supervisor.full_name or supervisor.email}",
                template_name="marketer_removed_assignment",
                context=context,
                to_emails=[old_marketer.email],
            ):
                sent_to.append(old_marketer.email)
        except User.DoesNotExist:
            pass

    return {"sent": len(sent_to) > 0, "emails": sent_to}
