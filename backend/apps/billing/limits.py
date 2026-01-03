"""
Tier limits enforcement for PostHub.

Functions and decorators for enforcing subscription limits:
- Company limits
- Persona limits
- Post limits
- Feature access
"""

import functools
import logging
from typing import Optional

from rest_framework.permissions import BasePermission

from apps.core.exceptions import PaymentRequired, TierLimitExceeded
from apps.organizations.models import Organization

logger = logging.getLogger(__name__)


# =============================================================================
# Limit Check Functions
# =============================================================================


def check_company_limit(*, organization: Organization) -> bool:
    """
    Check if organization can create another company.

    Args:
        organization: The organization to check

    Returns:
        True if can create company, False otherwise
    """
    return organization.can_add_company()


def check_persona_limit(*, company) -> bool:
    """
    Check if company can create another persona.

    Args:
        company: The company to check

    Returns:
        True if can create persona, False otherwise
    """
    organization = company.organization
    max_personas = organization.max_personas_per_company
    current_count = company.personas.count()

    return current_count < max_personas


def check_post_limit(*, organization: Organization) -> bool:
    """
    Check if organization can generate another post.

    Args:
        organization: The organization to check

    Returns:
        True if can generate post, False otherwise
    """
    max_posts = organization.max_posts_per_month

    # None means unlimited
    if max_posts is None:
        return True

    return organization.posts_this_month < max_posts


def check_feature_access(*, organization: Organization, feature: str) -> bool:
    """
    Check if organization has access to a feature.

    Args:
        organization: The organization to check
        feature: Feature code ('images', 'video', 'priority_queue')

    Returns:
        True if has access, False otherwise
    """
    if feature == "images":
        return organization.has_image_generation
    elif feature == "video":
        return organization.has_video_generation
    elif feature == "priority_queue":
        # Check if organization has priority queue add-on or plan includes it
        plan_limits = organization.get_plan_limits()
        if plan_limits.get("priority_queue", False):
            return True
        # Check add-ons
        return organization.purchased_addons.filter(
            addon__provides_priority_queue=True,
            is_active=True,
        ).exists()

    return False


def check_subscription_active(*, organization: Organization) -> bool:
    """
    Check if organization has an active subscription.

    Args:
        organization: The organization to check

    Returns:
        True if subscription is active, False otherwise
    """
    return organization.is_subscription_active()


def get_remaining_companies(*, organization: Organization) -> int:
    """
    Get remaining company slots for organization.

    Args:
        organization: The organization

    Returns:
        Number of remaining company slots
    """
    return organization.total_company_limit - organization.companies_count


def get_remaining_personas(*, company) -> int:
    """
    Get remaining persona slots for company.

    Args:
        company: The company

    Returns:
        Number of remaining persona slots
    """
    organization = company.organization
    max_personas = organization.max_personas_per_company
    current_count = company.personas.count()

    return max_personas - current_count


def get_remaining_posts(*, organization: Organization) -> Optional[int]:
    """
    Get remaining posts for this month.

    Args:
        organization: The organization

    Returns:
        Number of remaining posts, or None if unlimited
    """
    max_posts = organization.max_posts_per_month

    if max_posts is None:
        return None

    return max_posts - organization.posts_this_month


# =============================================================================
# Decorators
# =============================================================================


class RequiresActiveSubscription:
    """
    Decorator for views requiring an active subscription.

    Can optionally check for specific feature access.

    Usage:
        @RequiresActiveSubscription()
        def my_view(request):
            ...

        @RequiresActiveSubscription(feature='images')
        def image_generation_view(request):
            ...
    """

    def __init__(self, feature: Optional[str] = None):
        self.feature = feature

    def __call__(self, view_func):
        @functools.wraps(view_func)
        def wrapped(request, *args, **kwargs):
            user = request.user

            # Get organization
            organization = getattr(user, "organization", None)
            if not organization:
                raise PaymentRequired("No organization found")

            # Check subscription is active
            if not check_subscription_active(organization=organization):
                raise PaymentRequired("Active subscription required")

            # Check feature access if specified
            if self.feature:
                if not check_feature_access(organization=organization, feature=self.feature):
                    raise TierLimitExceeded(f"Upgrade your plan to access {self.feature}")

            return view_func(request, *args, **kwargs)

        return wrapped


class RequiresFeature:
    """
    Decorator for views requiring a specific feature.

    Usage:
        @RequiresFeature('images')
        def image_generation_view(request):
            ...
    """

    def __init__(self, feature: str):
        self.feature = feature

    def __call__(self, view_func):
        @functools.wraps(view_func)
        def wrapped(request, *args, **kwargs):
            user = request.user

            organization = getattr(user, "organization", None)
            if not organization:
                raise PaymentRequired("No organization found")

            if not check_feature_access(organization=organization, feature=self.feature):
                raise TierLimitExceeded(f"Upgrade your plan to access {self.feature}")

            return view_func(request, *args, **kwargs)

        return wrapped


# =============================================================================
# Permission Classes
# =============================================================================


class HasActiveSubscription(BasePermission):
    """
    Permission class for views requiring an active subscription.
    """

    message = "Active subscription required."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        organization = getattr(request.user, "organization", None)
        if not organization:
            return False

        return check_subscription_active(organization=organization)


class HasFeatureAccess(BasePermission):
    """
    Permission class for feature-gated views.

    Set required_feature on the view.

    Usage:
        class ImageGenerationView(APIView):
            permission_classes = [IsAuthenticated, HasFeatureAccess]
            required_feature = 'images'
    """

    message = "Feature not available in your plan."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        organization = getattr(request.user, "organization", None)
        if not organization:
            return False

        feature = getattr(view, "required_feature", None)
        if not feature:
            return True

        return check_feature_access(organization=organization, feature=feature)


class CanCreateCompany(BasePermission):
    """
    Permission class for company creation.
    """

    message = "Company limit reached. Upgrade your plan or purchase add-on."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        organization = getattr(request.user, "organization", None)
        if not organization:
            return False

        return check_company_limit(organization=organization)


class CanCreatePersona(BasePermission):
    """
    Permission class for persona creation.

    Requires company_id in view kwargs.
    """

    message = "Persona limit reached for this company."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        from apps.companies.models import Company

        # Get company from view kwargs or request data
        company_id = view.kwargs.get("company_id") or request.data.get("company")
        if not company_id:
            return True  # Let view handle missing company

        try:
            company = Company.objects.get(id=company_id)
        except Company.DoesNotExist:
            return True  # Let view handle invalid company

        return check_persona_limit(company=company)


class CanGeneratePost(BasePermission):
    """
    Permission class for post generation.
    """

    message = "Monthly post limit reached."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False

        organization = getattr(request.user, "organization", None)
        if not organization:
            return False

        return check_post_limit(organization=organization)


# =============================================================================
# Utility Functions
# =============================================================================


def enforce_company_limit(*, organization: Organization) -> None:
    """
    Enforce company limit, raise exception if exceeded.

    Args:
        organization: The organization

    Raises:
        TierLimitExceeded: If company limit reached
    """
    if not check_company_limit(organization=organization):
        raise TierLimitExceeded(
            f"Company limit reached ({organization.total_company_limit}). "
            "Upgrade your plan or purchase an extra company add-on."
        )


def enforce_persona_limit(*, company) -> None:
    """
    Enforce persona limit, raise exception if exceeded.

    Args:
        company: The company

    Raises:
        TierLimitExceeded: If persona limit reached
    """
    if not check_persona_limit(company=company):
        organization = company.organization
        raise TierLimitExceeded(
            f"Persona limit reached ({organization.max_personas_per_company} per company). "
            "Upgrade your plan to add more personas."
        )


def enforce_post_limit(*, organization: Organization) -> None:
    """
    Enforce post limit, raise exception if exceeded.

    Args:
        organization: The organization

    Raises:
        TierLimitExceeded: If post limit reached
    """
    if not check_post_limit(organization=organization):
        max_posts = organization.max_posts_per_month
        raise TierLimitExceeded(f"Monthly post limit reached ({max_posts}). " "Upgrade your plan for more posts.")


def enforce_feature_access(*, organization: Organization, feature: str) -> None:
    """
    Enforce feature access, raise exception if not available.

    Args:
        organization: The organization
        feature: Feature code

    Raises:
        TierLimitExceeded: If feature not available
    """
    if not check_feature_access(organization=organization, feature=feature):
        raise TierLimitExceeded(
            f"'{feature}' is not available in your current plan. " "Upgrade to access this feature."
        )


def enforce_active_subscription(*, organization: Organization) -> None:
    """
    Enforce active subscription, raise exception if not active.

    Args:
        organization: The organization

    Raises:
        PaymentRequired: If subscription not active
    """
    if not check_subscription_active(organization=organization):
        raise PaymentRequired("Active subscription required. Please subscribe or renew your subscription.")
