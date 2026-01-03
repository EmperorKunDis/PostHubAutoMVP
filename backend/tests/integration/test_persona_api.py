"""
Integration tests for Persona API endpoints.
"""

from rest_framework import status

import pytest

from apps.personas.models import Persona, PersonaStatus
from tests.factories import (
    ActivePersonaFactory,
    CompanyFactory,
    OrganizationFactory,
    PersonaFactory,
    ProOrganizationFactory,
)


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaListAPI:
    """Tests for GET /api/v1/personas/"""

    def test_list_personas_for_company(self, authenticated_client, supervisor_user):
        """Test listing personas for a company."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona1 = PersonaFactory(company=company, name="Persona 1")
        persona2 = PersonaFactory(company=company, name="Persona 2")
        # Persona from another company
        other_persona = PersonaFactory()

        response = authenticated_client.get(f"/api/v1/personas/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["status"] == "success"
        persona_ids = [p["id"] for p in response.data["data"]]
        assert str(persona1.id) in persona_ids
        assert str(persona2.id) in persona_ids
        assert str(other_persona.id) not in persona_ids

    def test_list_personas_requires_company_id(self, authenticated_client):
        """Test that companyId is required."""
        response = authenticated_client.get("/api/v1/personas/")

        assert response.status_code == status.HTTP_400_BAD_REQUEST
        assert response.data["code"] == "MISSING_COMPANY"

    def test_filter_active_personas(self, authenticated_client, supervisor_user):
        """Test filtering only active personas."""
        company = CompanyFactory(organization=supervisor_user.organization)
        active = ActivePersonaFactory(company=company)
        draft = PersonaFactory(company=company, status=PersonaStatus.DRAFT)

        response = authenticated_client.get(f"/api/v1/personas/?companyId={company.id}&activeOnly=true")

        assert response.status_code == status.HTTP_200_OK
        persona_ids = [p["id"] for p in response.data["data"]]
        assert str(active.id) in persona_ids
        assert str(draft.id) not in persona_ids

    def test_filter_selected_personas(self, authenticated_client, supervisor_user):
        """Test filtering only selected personas."""
        company = CompanyFactory(organization=supervisor_user.organization)
        selected = ActivePersonaFactory(company=company, is_selected=True)
        unselected = ActivePersonaFactory(company=company, is_selected=False)

        response = authenticated_client.get(f"/api/v1/personas/?companyId={company.id}&selectedOnly=true")

        assert response.status_code == status.HTTP_200_OK
        persona_ids = [p["id"] for p in response.data["data"]]
        assert str(selected.id) in persona_ids
        assert str(unselected.id) not in persona_ids


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaDetailAPI:
    """Tests for GET /api/v1/personas/{id}/"""

    def test_get_persona_detail(self, authenticated_client, supervisor_user):
        """Test getting persona details."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = PersonaFactory(
            company=company,
            name="Test Persona",
            archetype="sage",
            mbti="INTJ",
        )

        response = authenticated_client.get(f"/api/v1/personas/{persona.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["name"] == "Test Persona"
        assert response.data["data"]["archetype"] == "sage"

    def test_cannot_get_persona_from_other_company(self, authenticated_client, supervisor_user):
        """Test cannot access persona from unowned company."""
        company = CompanyFactory(organization=supervisor_user.organization)
        other_persona = PersonaFactory()

        response = authenticated_client.get(f"/api/v1/personas/{other_persona.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_404_NOT_FOUND


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaCreateAPI:
    """Tests for POST /api/v1/personas/"""

    def test_create_persona(self, authenticated_client, supervisor_user):
        """Test creating a persona."""
        org = ProOrganizationFactory()
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)

        response = authenticated_client.post(
            f"/api/v1/personas/?companyId={company.id}",
            {
                "name": "New Persona",
                "archetype": "hero",
                "mbti": "ENFJ",
                "bio": "A brave hero",
            },
        )

        assert response.status_code == status.HTTP_201_CREATED
        assert response.data["data"]["name"] == "New Persona"
        assert response.data["data"]["archetype"] == "hero"

    def test_persona_limit_enforced(self, authenticated_client, supervisor_user):
        """Test that persona limit per company is enforced."""
        org = OrganizationFactory(subscription_plan="basic")  # 3 personas
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)

        # Create 3 personas (limit for basic)
        for i in range(3):
            PersonaFactory(company=company, status=PersonaStatus.ACTIVE)

        response = authenticated_client.post(
            f"/api/v1/personas/?companyId={company.id}",
            {"name": "Over Limit Persona"},
        )

        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaUpdateAPI:
    """Tests for PATCH /api/v1/personas/{id}/"""

    def test_update_persona(self, authenticated_client, supervisor_user):
        """Test updating a persona."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = PersonaFactory(company=company, name="Old Name")

        response = authenticated_client.patch(
            f"/api/v1/personas/{persona.id}/?companyId={company.id}",
            {"name": "New Name", "humor_level": 80},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["name"] == "New Name"


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaActivateAPI:
    """Tests for POST /api/v1/personas/{id}/activate/"""

    def test_activate_persona(self, authenticated_client, supervisor_user):
        """Test activating a persona."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = PersonaFactory(company=company, status=PersonaStatus.DRAFT)

        response = authenticated_client.post(f"/api/v1/personas/{persona.id}/activate/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "active"


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaArchiveAPI:
    """Tests for POST /api/v1/personas/{id}/archive/"""

    def test_archive_persona(self, authenticated_client, supervisor_user):
        """Test archiving a persona."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company, is_selected=True)

        response = authenticated_client.post(f"/api/v1/personas/{persona.id}/archive/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["status"] == "archived"
        assert response.data["data"]["isSelected"] is False


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaSelectAPI:
    """Tests for POST /api/v1/personas/{id}/select/"""

    def test_select_persona(self, authenticated_client, supervisor_user):
        """Test selecting a persona."""
        org = ProOrganizationFactory()
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)
        persona = PersonaFactory(company=company, status=PersonaStatus.DRAFT)

        response = authenticated_client.post(f"/api/v1/personas/{persona.id}/select/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["isSelected"] is True
        assert response.data["data"]["status"] == "active"

    def test_select_limit_enforced(self, authenticated_client, supervisor_user):
        """Test selection limit is enforced."""
        org = OrganizationFactory(subscription_plan="basic")  # 3 personas
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)

        # Select 3 personas (limit)
        for i in range(3):
            ActivePersonaFactory(company=company, is_selected=True)

        new_persona = PersonaFactory(company=company, status=PersonaStatus.DRAFT)

        response = authenticated_client.post(f"/api/v1/personas/{new_persona.id}/select/?companyId={company.id}")

        assert response.status_code == status.HTTP_403_FORBIDDEN


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaDeselectAPI:
    """Tests for POST /api/v1/personas/{id}/deselect/"""

    def test_deselect_persona(self, authenticated_client, supervisor_user):
        """Test deselecting a persona."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = ActivePersonaFactory(company=company, is_selected=True)

        response = authenticated_client.post(f"/api/v1/personas/{persona.id}/deselect/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        assert response.data["data"]["isSelected"] is False


@pytest.mark.django_db
@pytest.mark.integration
class TestBulkSelectAPI:
    """Tests for POST /api/v1/personas/bulk-select/"""

    def test_bulk_select_personas(self, authenticated_client, supervisor_user):
        """Test bulk selecting personas."""
        org = ProOrganizationFactory()
        supervisor_user.organization = org
        supervisor_user.save()
        company = CompanyFactory(organization=org)
        persona1 = PersonaFactory(company=company)
        persona2 = PersonaFactory(company=company)

        response = authenticated_client.post(
            f"/api/v1/personas/bulk-select/?companyId={company.id}",
            {"personaIds": [str(persona1.id), str(persona2.id)]},
        )

        assert response.status_code == status.HTTP_200_OK
        assert response.data["meta"]["selectedCount"] == 2


@pytest.mark.django_db
@pytest.mark.integration
class TestActivePersonasAPI:
    """Tests for GET /api/v1/personas/active/"""

    def test_get_active_personas(self, authenticated_client, supervisor_user):
        """Test getting active and selected personas."""
        company = CompanyFactory(organization=supervisor_user.organization)
        active_selected = ActivePersonaFactory(company=company, is_selected=True)
        ActivePersonaFactory(company=company, is_selected=False)
        PersonaFactory(company=company, status=PersonaStatus.DRAFT)

        response = authenticated_client.get(f"/api/v1/personas/active/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        persona_ids = [p["id"] for p in response.data["data"]]
        assert str(active_selected.id) in persona_ids


@pytest.mark.django_db
@pytest.mark.integration
class TestDraftPersonasAPI:
    """Tests for GET /api/v1/personas/drafts/"""

    def test_get_draft_personas(self, authenticated_client, supervisor_user):
        """Test getting draft personas."""
        company = CompanyFactory(organization=supervisor_user.organization)
        draft = PersonaFactory(company=company, status=PersonaStatus.DRAFT)
        active = ActivePersonaFactory(company=company)

        response = authenticated_client.get(f"/api/v1/personas/drafts/?companyId={company.id}")

        assert response.status_code == status.HTTP_200_OK
        persona_ids = [p["id"] for p in response.data["data"]]
        assert str(draft.id) in persona_ids
        assert str(active.id) not in persona_ids


@pytest.mark.django_db
@pytest.mark.integration
class TestPersonaDeleteAPI:
    """Tests for DELETE /api/v1/personas/{id}/"""

    def test_delete_persona(self, authenticated_client, supervisor_user):
        """Test deleting a persona."""
        company = CompanyFactory(organization=supervisor_user.organization)
        persona = PersonaFactory(company=company)

        response = authenticated_client.delete(f"/api/v1/personas/{persona.id}/?companyId={company.id}")

        assert response.status_code == status.HTTP_204_NO_CONTENT
        assert not Persona.objects.filter(id=persona.id).exists()
