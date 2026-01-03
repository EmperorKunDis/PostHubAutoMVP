"""
Custom user manager for PostHub.
"""

from django.contrib.auth.models import BaseUserManager


class UserManager(BaseUserManager):
    """
    Custom user manager that uses email as the unique identifier.
    """

    def create_user(self, email, password=None, **extra_fields):
        """
        Create and save a regular user with the given email and password.
        """
        if not email:
            raise ValueError("Email is required")

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        """
        Create and save a superuser with the given email and password.
        """
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", "admin")

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)

    def get_marketers_for_manager(self, manager):
        """Get all marketers under a manager."""
        return self.filter(manager=manager, role="marketer", is_active=True)

    def get_supervisors_for_marketer(self, marketer):
        """Get all supervisors assigned to a marketer."""
        return self.filter(assigned_marketer=marketer, role="supervisor", is_active=True)

    def get_available_marketers(self):
        """Get marketers sorted by workload (least busy first)."""
        from django.db.models import Count

        return (
            self.filter(role="marketer", is_active=True)
            .annotate(supervisor_count=Count("assigned_supervisors"))
            .order_by("supervisor_count")
        )
