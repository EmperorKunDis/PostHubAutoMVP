"""
User model for PostHub.

Role Hierarchy:
    - Admin: Platform owner, full access
    - Manager: Team lead, manages marketers
    - Marketer: Content manager, manages assigned supervisors
    - Supervisor: Client (ONLY PAYING USER), owns organization
"""

import uuid

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models

from .managers import UserManager


class UserRole(models.TextChoices):
    """User role choices."""

    ADMIN = "admin", "Admin"
    MANAGER = "manager", "Manager"
    MARKETER = "marketer", "Marketer"
    SUPERVISOR = "supervisor", "Supervisor"


class User(AbstractBaseUser, PermissionsMixin):
    """
    Custom user model using email as the unique identifier.

    Relationships:
        - Supervisor → Organization (their account)
        - Supervisor → assigned_marketer (who manages them)
        - Marketer → manager (their team lead)
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    first_name = models.CharField(max_length=150, blank=True)
    last_name = models.CharField(max_length=150, blank=True)

    role = models.CharField(max_length=20, choices=UserRole.choices, default=UserRole.SUPERVISOR, db_index=True)

    # For Supervisors - their Organization
    organization = models.ForeignKey(
        "organizations.Organization", on_delete=models.SET_NULL, null=True, blank=True, related_name="members"
    )

    # For Marketers - their Manager
    manager = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="marketers",
        limit_choices_to={"role": UserRole.MANAGER},
    )

    # For Supervisors - their assigned Marketer
    assigned_marketer = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_supervisors",
        limit_choices_to={"role": UserRole.MARKETER},
    )

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        db_table = "users"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["email"]),
            models.Index(fields=["role"]),
            models.Index(fields=["organization"]),
            models.Index(fields=["assigned_marketer"]),
            models.Index(fields=["manager"]),
        ]

    def __str__(self):
        return self.email

    @property
    def full_name(self):
        """Return the full name of the user."""
        return f"{self.first_name} {self.last_name}".strip()

    def get_full_name(self):
        """Return the full name of the user."""
        return self.full_name

    @property
    def short_name(self):
        """Return the short name for the user."""
        return self.first_name

    def is_admin(self) -> bool:
        """Check if user is an admin."""
        return self.role == UserRole.ADMIN

    def is_manager(self) -> bool:
        """Check if user is a manager."""
        return self.role == UserRole.MANAGER

    def is_marketer(self) -> bool:
        """Check if user is a marketer."""
        return self.role == UserRole.MARKETER

    def is_supervisor(self) -> bool:
        """Check if user is a supervisor."""
        return self.role == UserRole.SUPERVISOR

    def can_manage_user(self, other_user: "User") -> bool:
        """Check if this user can manage another user."""
        if self.is_admin():
            return True

        if self.is_manager() and other_user.is_marketer():
            return other_user.manager_id == self.id

        if self.is_marketer() and other_user.is_supervisor():
            return other_user.assigned_marketer_id == self.id

        return False
