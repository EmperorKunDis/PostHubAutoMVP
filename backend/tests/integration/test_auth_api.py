"""
Integration tests for Auth API endpoints.
"""

from rest_framework import status

import pytest

from apps.organizations.models import SubscriptionStatus
from apps.users.models import User, UserRole
from tests.factories import MarketerUserFactory, UserFactory


@pytest.mark.django_db
@pytest.mark.integration
class TestUserRegistrationAPI:
    """Tests for POST /api/v1/auth/register/"""

    def test_register_creates_supervisor(self, api_client):
        """Test that registration creates a supervisor user."""
        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "new@example.com",
                "password": "securepass123",
                "firstName": "John",
                "lastName": "Doe",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["data"]["user"]["email"] == "new@example.com"
        assert response.data["data"]["user"]["role"] == "supervisor"

        # Verify user in DB
        user = User.objects.get(email="new@example.com")
        assert user.role == UserRole.SUPERVISOR
        assert user.first_name == "John"
        assert user.last_name == "Doe"

    def test_register_creates_organization(self, api_client):
        """Test that registration creates an organization."""
        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "new@example.com",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED

        user = User.objects.get(email="new@example.com")
        assert user.organization is not None
        assert user.organization.subscription_status == SubscriptionStatus.TRIALING

    def test_register_auto_assigns_marketer(self, api_client):
        """Test that new supervisor is auto-assigned to marketer."""
        marketer = MarketerUserFactory()

        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "new@example.com",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED

        user = User.objects.get(email="new@example.com")
        assert user.assigned_marketer == marketer

    def test_register_with_organization_name(self, api_client):
        """Test registration with custom organization name."""
        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "new@example.com",
                "password": "securepass123",
                "organizationName": "My Company",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED

        user = User.objects.get(email="new@example.com")
        assert user.organization.name == "My Company"

    def test_register_duplicate_email_fails(self, api_client):
        """Test that duplicate email fails."""
        UserFactory(email="existing@example.com")

        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "existing@example.com",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_invalid_email_fails(self, api_client):
        """Test that invalid email format fails."""
        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "not-an-email",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_register_missing_password_fails(self, api_client):
        """Test that missing password fails."""
        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "new@example.com",
            },
        )

        assert response.status_code == status.HTTP_400_BAD_REQUEST


@pytest.mark.django_db
@pytest.mark.integration
class TestUserProfileAPI:
    """Tests for GET/PATCH /api/v1/auth/profile/"""

    def test_get_profile_authenticated(self, authenticated_client, supervisor_user):
        """Test getting own profile when authenticated."""
        response = authenticated_client.get("/api/v1/auth/me/")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["email"] == supervisor_user.email
        assert response.data["role"] == "supervisor"

    def test_get_profile_unauthenticated(self, api_client):
        """Test that unauthenticated request fails."""
        response = api_client.get("/api/v1/auth/me/")

        assert response.status_code == status.HTTP_401_UNAUTHORIZED

    def test_update_profile_name(self, authenticated_client, supervisor_user):
        """Test updating profile name."""
        response = authenticated_client.patch(
            "/api/v1/auth/me/",
            {
                "firstName": "Updated",
                "lastName": "Name",
            },
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["firstName"] == "Updated"
        assert response.data["lastName"] == "Name"

        supervisor_user.refresh_from_db()
        assert supervisor_user.first_name == "Updated"
        assert supervisor_user.last_name == "Name"


@pytest.mark.django_db
@pytest.mark.integration
class TestCreateMarketerAPI:
    """Tests for POST /api/v1/users/marketers/"""

    def test_admin_can_create_marketer(self, admin_client):
        """Test that admin can create a marketer."""
        response = admin_client.post(
            "/api/v1/auth/marketers/create/",
            {
                "email": "newmarketer@example.com",
                "password": "securepass123",
                "firstName": "New",
                "lastName": "Marketer",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["role"] == "marketer"

        user = User.objects.get(email="newmarketer@example.com")
        assert user.role == UserRole.MARKETER

    def test_manager_can_create_marketer(self, manager_client, manager_user):
        """Test that manager can create a marketer under themselves."""
        response = manager_client.post(
            "/api/v1/auth/marketers/create/",
            {
                "email": "teammarketer@example.com",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED

        user = User.objects.get(email="teammarketer@example.com")
        assert user.manager == manager_user

    def test_supervisor_cannot_create_marketer(self, authenticated_client):
        """Test that supervisor cannot create marketers."""
        response = authenticated_client.post(
            "/api/v1/auth/marketers/create/",
            {
                "email": "marketer@example.com",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.integration
class TestCreateManagerAPI:
    """Tests for POST /api/v1/users/managers/"""

    def test_admin_can_create_manager(self, admin_client):
        """Test that admin can create a manager."""
        response = admin_client.post(
            "/api/v1/auth/managers/create/",
            {
                "email": "newmanager@example.com",
                "password": "securepass123",
                "firstName": "New",
                "lastName": "Manager",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["role"] == "manager"

    def test_manager_cannot_create_manager(self, manager_client):
        """Test that manager cannot create other managers."""
        response = manager_client.post(
            "/api/v1/auth/managers/create/",
            {
                "email": "anothermanager@example.com",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_supervisor_cannot_create_manager(self, authenticated_client):
        """Test that supervisor cannot create managers."""
        response = authenticated_client.post(
            "/api/v1/auth/managers/create/",
            {
                "email": "manager@example.com",
                "password": "securepass123",
            },
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.integration
class TestMarketerListAPI:
    """Tests for GET /api/v1/users/marketers/"""

    def test_admin_sees_all_marketers(self, admin_client):
        """Test that admin sees all marketers."""
        MarketerUserFactory()
        MarketerUserFactory()

        response = admin_client.get("/api/v1/auth/marketers/")

        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 2

    def test_manager_sees_own_marketers(self, manager_client, manager_user):
        """Test that manager sees only their marketers."""
        my_marketer = MarketerUserFactory(manager=manager_user)
        other_marketer = MarketerUserFactory()  # Different manager

        response = manager_client.get("/api/v1/auth/marketers/")

        assert response.status_code == status.HTTP_200_OK
        # Should only see their own marketer
        marketer_ids = [m["id"] for m in response.data]
        assert str(my_marketer.id) in marketer_ids
        assert str(other_marketer.id) not in marketer_ids

    def test_supervisor_cannot_list_marketers(self, authenticated_client):
        """Test that supervisor cannot list marketers."""
        response = authenticated_client.get("/api/v1/auth/marketers/")

        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.integration
class TestMySupervisorsAPI:
    """Tests for GET /api/v1/users/my-supervisors/"""

    def test_marketer_sees_assigned_supervisors(self, marketer_client, marketer_user):
        """Test that marketer sees their assigned supervisors."""
        # Create supervisors assigned to this marketer
        sup1 = UserFactory(role="supervisor", assigned_marketer=marketer_user)
        sup2 = UserFactory(role="supervisor", assigned_marketer=marketer_user)
        # Create supervisor assigned to someone else
        other_sup = UserFactory(role="supervisor")

        response = marketer_client.get("/api/v1/auth/my-supervisors/")

        assert response.status_code == status.HTTP_200_OK
        sup_ids = [s["id"] for s in response.data]
        assert str(sup1.id) in sup_ids
        assert str(sup2.id) in sup_ids
        assert str(other_sup.id) not in sup_ids

    def test_non_marketer_cannot_access(self, authenticated_client):
        """Test that supervisor cannot access this endpoint."""
        response = authenticated_client.get("/api/v1/auth/my-supervisors/")

        assert response.status_code == status.HTTP_403_FORBIDDEN
