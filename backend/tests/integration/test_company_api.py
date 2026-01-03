"""
Integration tests for Company API endpoints.
"""

from rest_framework import status

import pytest

from apps.companies.models import Company, CompanyStatus, OnboardingStep
from tests.factories import CompanyDNAFactory, CompanyFactory, MarketerUserFactory, OrganizationFactory, UserFactory


@pytest.mark.django_db
@pytest.mark.integration
class TestMyCompaniesListAPI:
    """Tests for GET /api/v1/companies/"""

    def test_supervisor_sees_own_companies(self, authenticated_client, supervisor_user):
        """Test supervisor sees only their own companies."""
        my_company = CompanyFactory(organization=supervisor_user.organization)
        other_org = OrganizationFactory()
        other_company = CompanyFactory(organization=other_org)

        response = authenticated_client.get("/api/v1/companies/")

        assert response.status_code == status.HTTP_200_OK
        company_ids = [c["id"] for c in response.data]
        assert str(my_company.id) in company_ids
        assert str(other_company.id) not in company_ids

    def test_marketer_sees_assigned_companies(self, marketer_client, marketer_user):
        """Test marketer sees companies of assigned supervisors."""
        # Supervisor assigned to this marketer
        sup = UserFactory(role="supervisor", assigned_marketer=marketer_user)
        org = OrganizationFactory(owner=sup)
        sup.organization = org
        sup.save()
        my_company = CompanyFactory(organization=org)

        # Unassigned company
        other_company = CompanyFactory()

        response = marketer_client.get("/api/v1/companies/")

        assert response.status_code == status.HTTP_200_OK
        company_ids = [c["id"] for c in response.data]
        assert str(my_company.id) in company_ids
        assert str(other_company.id) not in company_ids

    def test_manager_sees_team_companies(self, manager_client, manager_user):
        """Test manager sees companies of their marketers' supervisors."""
        marketer = MarketerUserFactory(manager=manager_user)
        sup = UserFactory(role="supervisor", assigned_marketer=marketer)
        org = OrganizationFactory(owner=sup)
        sup.organization = org
        sup.save()
        company = CompanyFactory(organization=org)

        response = manager_client.get("/api/v1/companies/")

        assert response.status_code == status.HTTP_200_OK
        company_ids = [c["id"] for c in response.data]
        assert str(company.id) in company_ids

    def test_admin_sees_all_companies(self, admin_client):
        """Test admin sees all companies."""
        CompanyFactory()
        CompanyFactory()

        response = admin_client.get("/api/v1/companies/")

        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 2


@pytest.mark.django_db
@pytest.mark.integration
class TestCompanyCreateAPI:
    """Tests for POST /api/v1/companies/"""

    def test_supervisor_creates_company(self, authenticated_client, supervisor_user):
        """Test supervisor can create a company."""
        supervisor_user.organization.max_companies = 2
        supervisor_user.organization.save()

        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "New Company",
                "website": "https://newcompany.com",
                "industry": "Technology",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["data"]["name"] == "New Company"
        assert response.data["data"]["status"] == "draft"

    def test_creates_company_dna(self, authenticated_client, supervisor_user):
        """Test that company DNA is created automatically."""
        supervisor_user.organization.max_companies = 2
        supervisor_user.organization.save()

        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "New Company",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        company = Company.objects.get(id=response.data["data"]["id"])
        assert hasattr(company, "dna")

    def test_company_limit_enforced(self, authenticated_client, supervisor_user):
        """Test that company limit is enforced."""
        supervisor_user.organization.max_companies = 1
        supervisor_user.organization.save()
        CompanyFactory(organization=supervisor_user.organization)

        response = authenticated_client.post(
            "/api/v1/companies/",
            {
                "name": "Over Limit Company",
            },
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_non_supervisor_cannot_create(self, marketer_client):
        """Test that non-supervisor cannot create company."""
        response = marketer_client.post(
            "/api/v1/companies/",
            {
                "name": "New Company",
            },
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.integration
class TestCompanyDetailAPI:
    """Tests for GET /api/v1/companies/{id}/"""

    def test_supervisor_gets_own_company(self, authenticated_client, supervisor_user):
        """Test supervisor can get their own company."""
        company = CompanyFactory(organization=supervisor_user.organization)
        CompanyDNAFactory(company=company)

        response = authenticated_client.get(f"/api/v1/companies/{company.id}/")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["id"] == str(company.id)

    def test_supervisor_cannot_get_other_company(self, authenticated_client):
        """Test supervisor cannot access other's company."""
        other_company = CompanyFactory()

        response = authenticated_client.get(f"/api/v1/companies/{other_company.id}/")

        assert response.status_code == status.HTTP_403_FORBIDDEN

    def test_marketer_gets_assigned_company(self, marketer_client, marketer_user):
        """Test marketer can access assigned supervisor's company."""
        sup = UserFactory(role="supervisor", assigned_marketer=marketer_user)
        org = OrganizationFactory(owner=sup)
        sup.organization = org
        sup.save()
        company = CompanyFactory(organization=org)
        CompanyDNAFactory(company=company)

        response = marketer_client.get(f"/api/v1/companies/{company.id}/")

        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
@pytest.mark.integration
class TestCompanyUpdateAPI:
    """Tests for PATCH /api/v1/companies/{id}/"""

    def test_supervisor_updates_company(self, authenticated_client, supervisor_user):
        """Test supervisor can update their company."""
        company = CompanyFactory(
            organization=supervisor_user.organization,
            name="Old Name",
        )

        response = authenticated_client.patch(
            f"/api/v1/companies/{company.id}/",
            {
                "name": "New Name",
                "industry": "Finance",
            },
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["name"] == "New Name"
        assert response.data["data"]["industry"] == "Finance"

    def test_marketer_can_update_assigned_company(self, marketer_client, marketer_user):
        """Test marketer can update assigned company."""
        sup = UserFactory(role="supervisor", assigned_marketer=marketer_user)
        org = OrganizationFactory(owner=sup)
        sup.organization = org
        sup.save()
        company = CompanyFactory(organization=org)

        response = marketer_client.patch(
            f"/api/v1/companies/{company.id}/",
            {
                "description": "Updated by marketer",
            },
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["description"] == "Updated by marketer"


@pytest.mark.django_db
@pytest.mark.integration
class TestCompanyDeleteAPI:
    """Tests for DELETE /api/v1/companies/{id}/"""

    def test_owner_can_delete_company(self, authenticated_client, supervisor_user):
        """Test organization owner can delete company."""
        company = CompanyFactory(organization=supervisor_user.organization)

        response = authenticated_client.delete(f"/api/v1/companies/{company.id}/")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not Company.objects.filter(id=company.id).exists()

    def test_marketer_cannot_delete_company(self, marketer_client, marketer_user):
        """Test marketer cannot delete company."""
        sup = UserFactory(role="supervisor", assigned_marketer=marketer_user)
        org = OrganizationFactory(owner=sup)
        sup.organization = org
        sup.save()
        company = CompanyFactory(organization=org)

        response = marketer_client.delete(f"/api/v1/companies/{company.id}/")

        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.integration
class TestCompanyDNAAPI:
    """Tests for GET/PATCH /api/v1/companies/{id}/dna/"""

    def test_get_company_dna(self, authenticated_client, supervisor_user):
        """Test getting company DNA."""
        company = CompanyFactory(organization=supervisor_user.organization)
        CompanyDNAFactory(company=company, mission="Our mission")

        response = authenticated_client.get(f"/api/v1/companies/{company.id}/dna/")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["mission"] == "Our mission"

    def test_update_company_dna(self, authenticated_client, supervisor_user):
        """Test updating company DNA."""
        company = CompanyFactory(organization=supervisor_user.organization)
        CompanyDNAFactory(company=company)

        response = authenticated_client.patch(
            f"/api/v1/companies/{company.id}/dna/",
            {
                "mission": "Updated mission",
                "vision": "Updated vision",
                "values": ["innovation", "quality"],
            },
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["mission"] == "Updated mission"
        assert response.data["data"]["vision"] == "Updated vision"

    def test_update_tone_settings(self, authenticated_client, supervisor_user):
        """Test updating DNA tone settings."""
        company = CompanyFactory(organization=supervisor_user.organization)
        CompanyDNAFactory(company=company)

        response = authenticated_client.patch(
            f"/api/v1/companies/{company.id}/dna/",
            {
                "toneFormalCasual": 30,
                "toneSeriousPlayful": 70,
            },
        )

        assert response.status_code == status.HTTP_200_OK


@pytest.mark.django_db
@pytest.mark.integration
class TestCompanyOnboardingAPI:
    """Tests for POST /api/v1/companies/{id}/onboarding/"""

    def test_advance_onboarding_step(self, authenticated_client, supervisor_user):
        """Test advancing onboarding step."""
        company = CompanyFactory(
            organization=supervisor_user.organization,
            onboarding_step=OnboardingStep.COMPANY_SEARCH,
        )

        response = authenticated_client.post(
            f"/api/v1/companies/{company.id}/onboarding/",
            {"step": OnboardingStep.COMPANY_SEARCH},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["onboardingStep"] == OnboardingStep.COMPANY_SEARCH

    def test_complete_onboarding(self, authenticated_client, supervisor_user):
        """Test completing onboarding activates company."""
        company = CompanyFactory(
            organization=supervisor_user.organization,
            status=CompanyStatus.DRAFT,
            onboarding_completed=False,
        )

        response = authenticated_client.post(
            f"/api/v1/companies/{company.id}/onboarding/",
            {"step": OnboardingStep.COMPLETED},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "active"
        assert response.data["data"]["onboardingCompleted"] is True


@pytest.mark.django_db
@pytest.mark.integration
class TestAdminCompanyListAPI:
    """Tests for GET /api/v1/admin/companies/"""

    def test_admin_sees_all_companies(self, admin_client):
        """Test admin sees all companies."""
        CompanyFactory()
        CompanyFactory()
        CompanyFactory()

        response = admin_client.get("/api/v1/companies/admin/all/")

        assert response.status_code == status.HTTP_200_OK
        assert len(response.data) >= 3

    def test_non_admin_cannot_access(self, authenticated_client):
        """Test non-admin cannot access admin endpoint."""
        response = authenticated_client.get("/api/v1/companies/admin/all/")

        assert response.status_code == status.HTTP_403_FORBIDDEN
