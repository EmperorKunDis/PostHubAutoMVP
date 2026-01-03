"""
Unit tests for User model.
"""

import pytest

from apps.users.models import User, UserRole
from tests.factories import (
    AdminUserFactory,
    ManagerUserFactory,
    MarketerUserFactory,
    OrganizationFactory,
    SupervisorUserFactory,
    UserFactory,
)


@pytest.mark.django_db
class TestUserModel:
    """Tests for User model."""

    def test_create_user_with_email(self):
        """Test creating a user with email."""
        user = User.objects.create_user(
            email="test@example.com",
            password="testpass123",
        )

        assert user.email == "test@example.com"
        assert user.check_password("testpass123")
        assert user.is_active is True
        assert user.is_staff is False

    def test_create_superuser(self):
        """Test creating a superuser."""
        user = User.objects.create_superuser(
            email="admin@example.com",
            password="adminpass123",
        )

        assert user.email == "admin@example.com"
        assert user.is_staff is True
        assert user.is_superuser is True
        assert user.role == UserRole.ADMIN

    def test_email_is_normalized(self):
        """Test that email is normalized."""
        user = User.objects.create_user(
            email="Test@EXAMPLE.com",
            password="testpass123",
        )

        assert user.email == "Test@example.com"

    def test_email_is_required(self):
        """Test that email is required."""
        with pytest.raises(ValueError):
            User.objects.create_user(email="", password="test")


@pytest.mark.django_db
class TestUserRoleHelpers:
    """Tests for User role helper methods."""

    def test_is_admin(self):
        """Test is_admin method."""
        admin = AdminUserFactory()
        supervisor = SupervisorUserFactory()

        assert admin.is_admin() is True
        assert supervisor.is_admin() is False

    def test_is_manager(self):
        """Test is_manager method."""
        manager = ManagerUserFactory()
        marketer = MarketerUserFactory()

        assert manager.is_manager() is True
        assert marketer.is_manager() is False

    def test_is_marketer(self):
        """Test is_marketer method."""
        marketer = MarketerUserFactory()
        supervisor = SupervisorUserFactory()

        assert marketer.is_marketer() is True
        assert supervisor.is_marketer() is False

    def test_is_supervisor(self):
        """Test is_supervisor method."""
        supervisor = SupervisorUserFactory()
        marketer = MarketerUserFactory()

        assert supervisor.is_supervisor() is True
        assert marketer.is_supervisor() is False


@pytest.mark.django_db
class TestUserRelationships:
    """Tests for User relationships."""

    def test_supervisor_organization(self):
        """Test supervisor has organization."""
        user = SupervisorUserFactory()
        org = OrganizationFactory(owner=user)
        user.organization = org
        user.save()

        assert user.organization == org
        assert org.owner == user

    def test_marketer_manager_relationship(self):
        """Test marketer belongs to manager."""
        manager = ManagerUserFactory()
        marketer = MarketerUserFactory(manager=manager)

        assert marketer.manager == manager

    def test_supervisor_assigned_marketer(self):
        """Test supervisor assigned to marketer."""
        marketer = MarketerUserFactory()
        supervisor = SupervisorUserFactory()
        supervisor.assigned_marketer = marketer
        supervisor.save()

        assert supervisor.assigned_marketer == marketer
        assert supervisor in marketer.assigned_supervisors.all()


@pytest.mark.django_db
class TestUserStr:
    """Tests for User string representation."""

    def test_user_str(self):
        """Test user string representation."""
        user = UserFactory(email="john@example.com", first_name="John", last_name="Doe")

        assert "john@example.com" in str(user)

    def test_full_name(self):
        """Test full name property."""
        user = UserFactory(first_name="John", last_name="Doe")

        assert user.full_name == "John Doe"

    def test_short_name(self):
        """Test short name property."""
        user = UserFactory(first_name="John")

        assert user.first_name == "John"
