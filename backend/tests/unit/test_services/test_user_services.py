"""
Unit tests for user services.
"""

from django.db import IntegrityError

import pytest

from apps.users.models import UserRole
from apps.users.services import (
    auto_assign_supervisor_to_marketer,
    manager_create,
    marketer_create,
    reassign_supervisor,
    redistribute_supervisors_from_marketer,
    supervisor_register,
    user_update,
)
from tests.factories import ManagerUserFactory, MarketerUserFactory, UserFactory


@pytest.mark.django_db
class TestSupervisorRegister:
    """Tests for supervisor_register service."""

    def test_creates_supervisor_user(self):
        """Test that supervisor_register creates a user with supervisor role."""
        user = supervisor_register(
            email="test@example.com",
            password="securepass123",
            first_name="John",
            last_name="Doe",
        )

        assert user.email == "test@example.com"
        assert user.role == UserRole.SUPERVISOR
        assert user.first_name == "John"
        assert user.last_name == "Doe"
        assert user.check_password("securepass123")

    def test_creates_organization_for_supervisor(self):
        """Test that supervisor_register creates an organization."""
        user = supervisor_register(
            email="test@example.com",
            password="securepass123",
        )

        assert user.organization is not None
        assert user.organization.owner == user
        assert user.organization.subscription_status == "trialing"

    def test_uses_custom_organization_name(self):
        """Test that custom organization name is used."""
        user = supervisor_register(
            email="test@example.com",
            password="securepass123",
            organization_name="My Company",
        )

        assert user.organization.name == "My Company"

    def test_generates_organization_name_from_email(self):
        """Test organization name is generated from email if not provided."""
        user = supervisor_register(
            email="johndoe@example.com",
            password="securepass123",
        )

        assert user.organization.name == "Johndoe"

    def test_auto_assigns_to_marketer_if_available(self):
        """Test that supervisor is auto-assigned to marketer."""
        marketer = MarketerUserFactory()

        user = supervisor_register(
            email="test@example.com",
            password="securepass123",
        )

        assert user.assigned_marketer == marketer

    def test_no_marketer_assigned_if_none_available(self):
        """Test that no marketer is assigned if none available."""
        user = supervisor_register(
            email="test@example.com",
            password="securepass123",
        )

        assert user.assigned_marketer is None

    def test_duplicate_email_raises_error(self):
        """Test that duplicate email raises IntegrityError."""
        supervisor_register(
            email="test@example.com",
            password="securepass123",
        )

        with pytest.raises(IntegrityError):
            supervisor_register(
                email="test@example.com",
                password="anotherpass",
            )


@pytest.mark.django_db
class TestAutoAssignSupervisorToMarketer:
    """Tests for auto_assign_supervisor_to_marketer service."""

    def test_assigns_to_least_busy_marketer(self):
        """Test that supervisor is assigned to marketer with fewest supervisors."""
        manager = ManagerUserFactory()
        busy_marketer = MarketerUserFactory(manager=manager)
        free_marketer = MarketerUserFactory(manager=manager)

        # Create supervisors for the busy marketer
        for _ in range(5):
            sup = UserFactory(role="supervisor")
            sup.assigned_marketer = busy_marketer
            sup.save()

        new_supervisor = UserFactory(role="supervisor")
        assigned_marketer = auto_assign_supervisor_to_marketer(supervisor=new_supervisor)

        assert assigned_marketer == free_marketer
        assert new_supervisor.assigned_marketer == free_marketer

    def test_returns_none_if_no_marketers(self):
        """Test that None is returned if no marketers available."""
        supervisor = UserFactory(role="supervisor")

        result = auto_assign_supervisor_to_marketer(supervisor=supervisor)

        assert result is None
        assert supervisor.assigned_marketer is None


@pytest.mark.django_db
class TestReassignSupervisor:
    """Tests for reassign_supervisor service."""

    def test_reassigns_supervisor_to_new_marketer(self):
        """Test that supervisor is reassigned to a new marketer."""
        manager = ManagerUserFactory()
        old_marketer = MarketerUserFactory(manager=manager)
        new_marketer = MarketerUserFactory(manager=manager)

        supervisor = UserFactory(role="supervisor", assigned_marketer=old_marketer)

        result = reassign_supervisor(supervisor=supervisor, marketer=new_marketer)

        assert result.assigned_marketer == new_marketer
        supervisor.refresh_from_db()
        assert supervisor.assigned_marketer == new_marketer

    def test_raises_error_for_non_marketer(self):
        """Test that ValueError is raised if target is not a marketer."""
        supervisor = UserFactory(role="supervisor")
        non_marketer = UserFactory(role="supervisor")

        with pytest.raises(ValueError, match="not a marketer"):
            reassign_supervisor(supervisor=supervisor, marketer=non_marketer)


@pytest.mark.django_db
class TestMarketerCreate:
    """Tests for marketer_create service."""

    def test_creates_marketer(self):
        """Test that marketer_create creates a marketer."""
        marketer = marketer_create(
            email="marketer@example.com",
            password="securepass123",
            first_name="Jane",
            last_name="Doe",
        )

        assert marketer.email == "marketer@example.com"
        assert marketer.role == UserRole.MARKETER
        assert marketer.check_password("securepass123")

    def test_assigns_to_manager(self):
        """Test that marketer is assigned to specified manager."""
        manager = ManagerUserFactory()

        marketer = marketer_create(
            email="marketer@example.com",
            password="securepass123",
            manager=manager,
        )

        assert marketer.manager == manager


@pytest.mark.django_db
class TestManagerCreate:
    """Tests for manager_create service."""

    def test_creates_manager(self):
        """Test that manager_create creates a manager."""
        manager = manager_create(
            email="manager@example.com",
            password="securepass123",
            first_name="Bob",
            last_name="Smith",
        )

        assert manager.email == "manager@example.com"
        assert manager.role == UserRole.MANAGER
        assert manager.check_password("securepass123")


@pytest.mark.django_db
class TestRedistributeSupervisors:
    """Tests for redistribute_supervisors_from_marketer service."""

    def test_redistributes_supervisors_to_other_marketers(self):
        """Test that supervisors are redistributed when marketer leaves."""
        manager = ManagerUserFactory()
        leaving_marketer = MarketerUserFactory(manager=manager)
        remaining_marketer = MarketerUserFactory(manager=manager)

        # Create supervisors for the leaving marketer
        supervisors = []
        for _ in range(3):
            sup = UserFactory(role="supervisor", assigned_marketer=leaving_marketer)
            supervisors.append(sup)

        count = redistribute_supervisors_from_marketer(marketer=leaving_marketer)

        assert count == 3
        for sup in supervisors:
            sup.refresh_from_db()
            assert sup.assigned_marketer == remaining_marketer

    def test_returns_zero_if_no_supervisors(self):
        """Test that 0 is returned if marketer has no supervisors."""
        marketer = MarketerUserFactory()

        count = redistribute_supervisors_from_marketer(marketer=marketer)

        assert count == 0


@pytest.mark.django_db
class TestUserUpdate:
    """Tests for user_update service."""

    def test_updates_first_name(self):
        """Test that first name is updated."""
        user = UserFactory(first_name="Old")

        result = user_update(user=user, first_name="New")

        assert result.first_name == "New"
        user.refresh_from_db()
        assert user.first_name == "New"

    def test_updates_last_name(self):
        """Test that last name is updated."""
        user = UserFactory(last_name="Old")

        result = user_update(user=user, last_name="New")

        assert result.last_name == "New"

    def test_no_change_if_no_params(self):
        """Test that no changes are made if no params provided."""
        user = UserFactory(first_name="Original", last_name="Name")

        result = user_update(user=user)

        assert result.first_name == "Original"
        assert result.last_name == "Name"
