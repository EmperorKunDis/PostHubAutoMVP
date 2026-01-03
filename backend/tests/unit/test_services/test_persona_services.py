"""
Unit tests for persona services.
"""

import pytest

from apps.core.exceptions import SubscriptionLimitException
from apps.personas.models import Persona, PersonaStatus
from apps.personas.services import (
    bulk_create_personas,
    persona_activate,
    persona_archive,
    persona_create,
    persona_delete,
    persona_deselect,
    persona_select,
    persona_update,
)
from tests.factories import (
    ActivePersonaFactory,
    CompanyFactory,
    OrganizationFactory,
    PersonaFactory,
    ProOrganizationFactory,
    UltimateOrganizationFactory,
)


@pytest.mark.django_db
class TestPersonaCreate:
    """Tests for persona_create service."""

    def test_creates_persona_successfully(self):
        """Test creating a persona within limit."""
        org = ProOrganizationFactory()  # Pro has 6 personas per company
        company = CompanyFactory(organization=org)

        persona = persona_create(
            company=company,
            name="Test Persona",
            archetype="sage",
            mbti="INTJ",
        )

        assert persona.name == "Test Persona"
        assert persona.company == company
        assert persona.status == PersonaStatus.DRAFT
        assert persona.archetype == "sage"
        assert persona.mbti == "INTJ"

    def test_creates_persona_with_all_fields(self):
        """Test creating persona with all optional fields."""
        org = ProOrganizationFactory()
        company = CompanyFactory(organization=org)

        persona = persona_create(
            company=company,
            name="Full Persona",
            bio="A detailed biography",
            archetype="hero",
            mbti="ENFJ",
            values=["courage", "honor"],
            frustrations=["injustice", "cowardice"],
            vocabulary_level="professional",
            sentence_style="mixed",
            humor_level=60,
            formality_level=40,
            signature_phrases=["Let's do this!"],
            emoji_usage="moderate",
            visual_style="bold",
            color_palette=["#FF0000", "#0000FF"],
            expertise_topics=["leadership", "motivation"],
            content_angles=["inspirational", "actionable"],
        )

        assert persona.bio == "A detailed biography"
        assert persona.values == ["courage", "honor"]
        assert persona.humor_level == 60
        assert persona.formality_level == 40

    def test_raises_exception_when_limit_exceeded(self):
        """Test that creating persona over limit raises exception."""
        org = OrganizationFactory(subscription_plan="basic")  # Basic has 3 personas
        company = CompanyFactory(organization=org)

        # Create personas up to limit
        for i in range(3):
            PersonaFactory(company=company, status=PersonaStatus.ACTIVE)

        with pytest.raises(SubscriptionLimitException):
            persona_create(
                company=company,
                name="Over Limit Persona",
            )

    def test_sets_ai_generation_metadata(self):
        """Test that AI generation metadata is set."""
        org = ProOrganizationFactory()
        company = CompanyFactory(organization=org)

        persona = persona_create(
            company=company,
            name="AI Persona",
            is_ai_generated=True,
            generation_prompt="Create a sage archetype",
            generation_model="gpt-4",
        )

        assert persona.is_ai_generated is True
        assert persona.generation_prompt == "Create a sage archetype"
        assert persona.generation_model == "gpt-4"


@pytest.mark.django_db
class TestPersonaUpdate:
    """Tests for persona_update service."""

    def test_updates_name(self):
        """Test updating persona name."""
        persona = PersonaFactory(name="Old Name")

        updated = persona_update(persona=persona, name="New Name")

        assert updated.name == "New Name"

    def test_updates_multiple_fields(self):
        """Test updating multiple fields."""
        persona = PersonaFactory()

        updated = persona_update(
            persona=persona,
            name="Updated Persona",
            bio="New bio",
            archetype="creator",
            humor_level=80,
        )

        assert updated.name == "Updated Persona"
        assert updated.bio == "New bio"
        assert updated.archetype == "creator"
        assert updated.humor_level == 80

    def test_updates_list_fields(self):
        """Test updating list fields."""
        persona = PersonaFactory(values=["old"])

        updated = persona_update(
            persona=persona,
            values=["new1", "new2"],
            expertise_topics=["topic1", "topic2"],
        )

        assert updated.values == ["new1", "new2"]
        assert updated.expertise_topics == ["topic1", "topic2"]

    def test_no_change_with_none_values(self):
        """Test that None values don't change existing data."""
        persona = PersonaFactory(name="Original", bio="Original bio")

        updated = persona_update(persona=persona)

        assert updated.name == "Original"
        assert updated.bio == "Original bio"


@pytest.mark.django_db
class TestPersonaActivate:
    """Tests for persona_activate service."""

    def test_activates_draft_persona(self):
        """Test activating a draft persona."""
        persona = PersonaFactory(status=PersonaStatus.DRAFT)

        updated = persona_activate(persona=persona)

        assert updated.status == PersonaStatus.ACTIVE

    def test_activates_archived_persona(self):
        """Test activating an archived persona."""
        persona = PersonaFactory(status=PersonaStatus.ARCHIVED)

        updated = persona_activate(persona=persona)

        assert updated.status == PersonaStatus.ACTIVE


@pytest.mark.django_db
class TestPersonaArchive:
    """Tests for persona_archive service."""

    def test_archives_persona(self):
        """Test archiving a persona."""
        persona = ActivePersonaFactory(is_selected=True)

        updated = persona_archive(persona=persona)

        assert updated.status == PersonaStatus.ARCHIVED
        assert updated.is_selected is False


@pytest.mark.django_db
class TestPersonaSelect:
    """Tests for persona_select service."""

    def test_selects_persona(self):
        """Test selecting a persona."""
        org = ProOrganizationFactory()  # Pro allows more personas
        company = CompanyFactory(organization=org)
        persona = PersonaFactory(company=company, status=PersonaStatus.DRAFT)

        updated = persona_select(persona=persona)

        assert updated.is_selected is True
        assert updated.selected_at is not None
        assert updated.status == PersonaStatus.ACTIVE

    def test_raises_exception_when_selection_limit_exceeded(self):
        """Test that selecting over limit raises exception."""
        org = OrganizationFactory(subscription_plan="basic")  # Basic has 3 personas
        company = CompanyFactory(organization=org)

        # Create and select personas up to limit
        for i in range(3):
            ActivePersonaFactory(company=company, is_selected=True)

        new_persona = PersonaFactory(company=company, status=PersonaStatus.DRAFT)

        with pytest.raises(SubscriptionLimitException):
            persona_select(persona=new_persona)


@pytest.mark.django_db
class TestPersonaDeselect:
    """Tests for persona_deselect service."""

    def test_deselects_persona(self):
        """Test deselecting a persona."""
        persona = ActivePersonaFactory(is_selected=True)

        updated = persona_deselect(persona=persona)

        assert updated.is_selected is False


@pytest.mark.django_db
class TestBulkCreatePersonas:
    """Tests for bulk_create_personas service."""

    def test_creates_multiple_personas(self):
        """Test bulk creating personas."""
        org = UltimateOrganizationFactory()  # Ultimate has 12 personas
        company = CompanyFactory(organization=org)

        personas_data = [
            {"name": "Persona 1", "archetype": "sage"},
            {"name": "Persona 2", "archetype": "hero"},
            {"name": "Persona 3", "archetype": "creator"},
        ]

        personas = bulk_create_personas(company=company, personas_data=personas_data)

        assert len(personas) == 3
        assert all(p.status == PersonaStatus.DRAFT for p in personas)
        assert personas[0].name == "Persona 1"
        assert personas[1].archetype == "hero"

    def test_raises_exception_when_bulk_exceeds_limit(self):
        """Test that bulk create over limit raises exception."""
        org = OrganizationFactory(subscription_plan="basic")  # Basic has 3 personas
        company = CompanyFactory(organization=org)

        # Try to create 5 personas with limit of 3
        personas_data = [{"name": f"Persona {i}"} for i in range(5)]

        with pytest.raises(SubscriptionLimitException):
            bulk_create_personas(company=company, personas_data=personas_data)


@pytest.mark.django_db
class TestPersonaDelete:
    """Tests for persona_delete service."""

    def test_deletes_persona(self):
        """Test deleting a persona."""
        persona = PersonaFactory()
        persona_id = persona.id

        persona_delete(persona=persona)

        assert not Persona.objects.filter(id=persona_id).exists()
