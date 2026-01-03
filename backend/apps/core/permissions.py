"""
Role-based permissions for PostHub API.

Role Hierarchy:
    ADMIN (4) > MANAGER (3) > MARKETER (2) > SUPERVISOR (1)

Permission Matrix:
    - Admin: Full access to everything
    - Manager: View team's companies, create marketers
    - Marketer: View assigned companies, manage content
    - Supervisor: Own organization and companies only
"""

from rest_framework.permissions import BasePermission


class UserRole:
    """User role constants."""

    ADMIN = "admin"
    MANAGER = "manager"
    MARKETER = "marketer"
    SUPERVISOR = "supervisor"


ROLE_HIERARCHY = {
    UserRole.ADMIN: 4,
    UserRole.MANAGER: 3,
    UserRole.MARKETER: 2,
    UserRole.SUPERVISOR: 1,
}


def get_role_level(role: str) -> int:
    """Get the hierarchy level for a role."""
    return ROLE_HIERARCHY.get(role, 0)


class IsAdmin(BasePermission):
    """Permission class for Admin-only access."""

    message = "Admin access required."

    def has_permission(self, request, view):
        return request.user.is_authenticated and getattr(request.user, "role", None) == UserRole.ADMIN


class IsManagerOrAbove(BasePermission):
    """Permission class for Manager and Admin access."""

    message = "Manager or higher access required."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return get_role_level(getattr(request.user, "role", "")) >= ROLE_HIERARCHY[UserRole.MANAGER]


class IsMarketerOrAbove(BasePermission):
    """Permission class for Marketer, Manager, and Admin access."""

    message = "Marketer or higher access required."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return get_role_level(getattr(request.user, "role", "")) >= ROLE_HIERARCHY[UserRole.MARKETER]


class IsSupervisorOrAbove(BasePermission):
    """Permission class for any authenticated user with a valid role."""

    message = "Authentication required."

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        return get_role_level(getattr(request.user, "role", "")) >= ROLE_HIERARCHY[UserRole.SUPERVISOR]


class CanAccessOrganization(BasePermission):
    """
    Role-based organization access permission.

    Access Rules:
    - Admin: All organizations
    - Manager: Organizations of assigned marketers' supervisors
    - Marketer: Organizations of assigned supervisors
    - Supervisor: Own organization only
    """

    message = "You do not have access to this organization."

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user.is_authenticated:
            return False

        role = getattr(user, "role", None)

        # Admin has access to everything
        if role == UserRole.ADMIN:
            return True

        # Get the organization from the object
        organization = getattr(obj, "organization", obj)

        # Supervisor can only access their own organization
        if role == UserRole.SUPERVISOR:
            return user.organization_id == organization.id

        # Marketer can access organizations of assigned supervisors
        if role == UserRole.MARKETER:
            return organization.owner.assigned_marketer_id == user.id

        # Manager can access organizations of their team's supervisors
        if role == UserRole.MANAGER:
            # Check if the organization's owner is assigned to a marketer under this manager
            owner = organization.owner
            if hasattr(owner, "assigned_marketer") and owner.assigned_marketer:
                return owner.assigned_marketer.manager_id == user.id
            return False

        return False


class CanAccessCompany(BasePermission):
    """
    Role-based company access permission.

    Access Rules:
    - Admin: All companies
    - Manager: Companies of assigned marketers' supervisors
    - Marketer: Companies of assigned supervisors
    - Supervisor: Own companies only
    """

    message = "You do not have access to this company."

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user.is_authenticated:
            return False

        role = getattr(user, "role", None)

        # Admin has access to everything
        if role == UserRole.ADMIN:
            return True

        # Get the organization from the company
        organization = obj.organization

        # Supervisor can only access companies in their organization
        if role == UserRole.SUPERVISOR:
            return user.organization_id == organization.id

        # Marketer can access companies of assigned supervisors
        if role == UserRole.MARKETER:
            return organization.owner.assigned_marketer_id == user.id

        # Manager can access companies of their team's supervisors
        if role == UserRole.MANAGER:
            owner = organization.owner
            if hasattr(owner, "assigned_marketer") and owner.assigned_marketer:
                return owner.assigned_marketer.manager_id == user.id
            return False

        return False


class IsOrganizationOwner(BasePermission):
    """Permission to check if user is the owner of the organization."""

    message = "Only the organization owner can perform this action."

    def has_object_permission(self, request, view, obj):
        if not request.user.is_authenticated:
            return False

        organization = getattr(obj, "organization", obj)
        return organization.owner_id == request.user.id


# Alias for backwards compatibility
IsSupervisor = IsSupervisorOrAbove
