"""
End-to-end tests for the onboarding flow.

These tests simulate a complete user journey from registration
through company setup and persona selection.
"""

from rest_framework import status

import pytest

from apps.companies.models import Company, CompanyStatus, OnboardingStep
from apps.organizations.models import SubscriptionStatus
from apps.users.models import User, UserRole
from tests.factories import MarketerUserFactory


@pytest.mark.django_db
@pytest.mark.e2e
class TestSupervisorOnboardingFlow:
    """End-to-end tests for supervisor onboarding flow."""

    def test_complete_registration_flow(self, api_client):
        """
        Test complete registration flow:
        1. Register as supervisor
        2. Verify organization is created with trial
        3. Verify auto-assigned to marketer
        """
        # Ensure marketer exists for auto-assignment
        marketer = MarketerUserFactory()

        # Step 1: Register
        response = api_client.post(
            "/api/v1/auth/register/",
            {
                "email": "newsupervisor@example.com",
                "password": "SecurePass123!",
                "firstName": "New",
                "lastName": "Supervisor",
                "organizationName": "My New Business",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED

        # Verify user created correctly
        user = User.objects.get(email="newsupervisor@example.com")
        assert user.role == UserRole.SUPERVISOR
        assert user.first_name == "New"
        assert user.last_name == "Supervisor"

        # Verify organization created with trial
        assert user.organization is not None
        assert user.organization.name == "My New Business"
        assert user.organization.subscription_status == SubscriptionStatus.TRIALING

        # Verify auto-assignment to marketer
        assert user.assigned_marketer == marketer

    def test_complete_company_onboarding_flow(self, authenticated_client, supervisor_user):
        """
        Test complete company onboarding flow:
        1. Create company
        2. Update company details
        3. Update company DNA
        4. Advance through onboarding steps
        5. Complete onboarding
        """
        # Increase company limit for test
        supervisor_user.organization.max_companies = 5
        supervisor_user.organization.save()

        # Step 1: Create company
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "My New Company",
                "website": "https://mynewcompany.com",
                "industry": "Technology",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        # Api returns {status: success, data: {id: ...}}
        company_data = response.data["data"]
        company_id = company_data["id"]
        assert company_data["status"] == "draft"
        assert company_data["onboardingStep"] == OnboardingStep.COMPANY_SEARCH

        # Step 2: Update company details
        response = authenticated_client.patch(
            f"/api/v1/companies/{company_id}/",
            {
                "description": "A technology company focused on innovation",
                "facebookUrl": "https://facebook.com/mycompany",
                "instagramUrl": "https://instagram.com/mycompany",
            },
        )

        assert response.status_code == status.HTTP_200_OK

        # Step 3: Update company DNA
        response = authenticated_client.patch(
            f"/api/v1/companies/{company_id}/dna/",
            {
                "mission": "To revolutionize technology",
                "vision": "A world connected by innovation",
                "values": ["innovation", "quality", "integrity"],
                "targetAudience": "Tech-savvy professionals and businesses",
                "toneFormalCasual": 40,
                "toneSeriousPlayful": 30,
            },
        )

        assert response.status_code == status.HTTP_200_OK

        # Step 4: Advance through onboarding steps
        steps = [
            OnboardingStep.COMPANY_INFO,
            OnboardingStep.COMPANY_SEARCH,
            OnboardingStep.DNA_REVIEW,
            OnboardingStep.PERSONA_GENERATION,
            OnboardingStep.PERSONA_SELECTION,
        ]

        for step in steps:
            response = authenticated_client.post(
                f"/api/v1/companies/{company_id}/onboarding/",
                {"step": step},
            )
            assert response.status_code == status.HTTP_200_OK
            assert response.data["data"]["onboardingStep"] == step

        # Step 5: Complete onboarding
        response = authenticated_client.post(
            f"/api/v1/companies/{company_id}/onboarding/",
            {"step": OnboardingStep.COMPLETED},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "active"
        assert response.data["data"]["onboardingCompleted"] is True

        # Verify in database
        company = Company.objects.get(id=company_id)
        assert company.status == CompanyStatus.ACTIVE
        assert company.onboarding_completed is True


@pytest.mark.django_db
@pytest.mark.e2e
class TestPersonaSelectionFlow:
    """End-to-end tests for persona selection flow."""

    def test_create_and_select_personas(self, authenticated_client, supervisor_user):
        """
        Test persona selection flow:
        1. Create company
        2. Create multiple personas
        3. Activate personas
        4. Select personas within limit
        """
        # Setup: Pro organization (6 personas per company)
        supervisor_user.organization.subscription_plan = "pro"
        supervisor_user.organization.max_companies = 5
        supervisor_user.organization.save()

        # Step 1: Create company
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "Persona Test Company",
            },
        )
        assert response.status_code == status.HTTP_201_CREATED
        company_id = response.data["data"]["id"]

        # Step 2: Create multiple personas
        created_personas = []
        archetypes = ["sage", "hero", "creator", "caregiver"]

        for archetype in archetypes:
            response = authenticated_client.post(
                f"/api/v1/personas/?companyId={company_id}",
                {
                    "name": f"Test {archetype.title()}",
                    "archetype": archetype,
                    "mbti": "INTJ",
                    "bio": f"A {archetype} persona for testing",
                },
            )
            assert response.status_code == status.HTTP_201_CREATED
            created_personas.append(response.data["data"]["id"])

        # Step 3: Activate personas
        for persona_id in created_personas[:3]:  # Activate first 3
            response = authenticated_client.post(f"/api/v1/personas/{persona_id}/activate/?companyId={company_id}")
            assert response.status_code == status.HTTP_200_OK

        # Step 4: Select personas
        for persona_id in created_personas[:3]:
            response = authenticated_client.post(f"/api/v1/personas/{persona_id}/select/?companyId={company_id}")
            assert response.status_code == status.HTTP_200_OK

        # Verify selected personas
        response = authenticated_client.get(f"/api/v1/personas/?companyId={company_id}&selectedOnly=true")
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data["data"]) == 3


@pytest.mark.django_db
@pytest.mark.e2e
class TestMultiCompanyFlow:
    """End-to-end tests for multi-company management."""

    def test_create_multiple_companies_within_limit(self, authenticated_client, supervisor_user):
        """
        Test creating multiple companies:
        1. Create first company
        2. Create second company (within limit)
        3. Verify both accessible
        """
        # Setup: Pro organization (2 companies)
        supervisor_user.organization.subscription_plan = "pro"
        supervisor_user.organization.max_companies = 2
        supervisor_user.organization.save()

        # Create first company
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "First Company",
                "industry": "Technology",
            },
        )
        assert response.status_code == status.HTTP_201_CREATED
        company1_id = response.data["data"]["id"]

        # Create second company
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "Second Company",
                "industry": "Finance",
            },
        )
        assert response.status_code == status.HTTP_201_CREATED
        company2_id = response.data["data"]["id"]

        # List companies - should see both
        response = authenticated_client.get("/api/v1/companies/")
        assert response.status_code == status.HTTP_200_OK
        company_ids = [c["id"] for c in response.data]
        assert company1_id in company_ids
        assert company2_id in company_ids

    def test_company_limit_enforcement(self, authenticated_client, supervisor_user):
        """
        Test company limit enforcement:
        1. Create companies up to limit
        2. Try to create one more
        3. Verify rejection
        """
        # Setup: Basic organization (1 company)
        supervisor_user.organization.subscription_plan = "basic"
        supervisor_user.organization.max_companies = 1
        supervisor_user.organization.extra_companies_addon = 0
        supervisor_user.organization.save()

        # Create first company (within limit)
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "Only Company",
            },
        )
        assert response.status_code == status.HTTP_201_CREATED

        # Try to create second company (over limit)
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "Over Limit Company",
            },
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.e2e
class TestRoleBasedAccessFlow:
    """End-to-end tests for role-based access."""

    def test_marketer_can_view_assigned_companies(self, api_client, marketer_client, marketer_user):
        """
        Test marketer access to assigned supervisor's companies:
        1. Supervisor registers and creates company
        2. Marketer can view assigned company
        """
        from tests.factories import CompanyFactory, OrganizationFactory, SupervisorUserFactory

        # Create supervisor assigned to marketer
        supervisor = SupervisorUserFactory(assigned_marketer=marketer_user)
        org = OrganizationFactory(owner=supervisor)
        supervisor.organization = org
        supervisor.save()

        # Create company under supervisor's organization
        company = CompanyFactory(organization=org, name="Assigned Company")

        # Marketer can view the company
        response = marketer_client.get("/api/v1/companies/")

        assert response.status_code == status.HTTP_200_OK
        company_ids = [c["id"] for c in response.data]
        assert str(company.id) in company_ids

    def test_supervisor_cannot_view_others_companies(self, authenticated_client, supervisor_user):
        """
        Test supervisor cannot view other supervisors' companies.
        """
        from tests.factories import CompanyFactory, OrganizationFactory

        # Create another organization with company
        other_org = OrganizationFactory()
        other_company = CompanyFactory(organization=other_org, name="Other Company")

        # Supervisor cannot see the other company
        response = authenticated_client.get("/api/v1/companies/")

        assert response.status_code == status.HTTP_200_OK
        company_ids = [c["id"] for c in response.data]
        assert str(other_company.id) not in company_ids


@pytest.mark.django_db
@pytest.mark.e2e
class TestSubscriptionTierFlow:
    """End-to-end tests for subscription tier features."""

    def test_trial_limitations(self, authenticated_client, supervisor_user):
        """
        Test trial tier limitations:
        - 1 company
        - 2 personas per company
        - 8 posts per month
        """
        # Ensure trial subscription
        supervisor_user.organization.subscription_plan = "trial"
        supervisor_user.organization.subscription_status = "trialing"
        supervisor_user.organization.max_companies = 1
        supervisor_user.organization.save()

        # Create company
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "Trial Company",
            },
        )
        assert response.status_code == status.HTTP_201_CREATED
        company_id = response.data["data"]["id"]

        # Try to create second company - should fail
        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "Second Trial Company",
            },
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN

        # Create 2 personas (limit for trial)
        for i in range(2):
            response = authenticated_client.post(
                f"/api/v1/personas/?companyId={company_id}",
                {"name": f"Trial Persona {i+1}"},
            )
            assert response.status_code == status.HTTP_201_CREATED

        # Third persona should fail
        response = authenticated_client.post(
            f"/api/v1/personas/?companyId={company_id}",
            {"name": "Over Limit Persona"},
        )
        assert response.status_code == status.HTTP_403_FORBIDDEN
