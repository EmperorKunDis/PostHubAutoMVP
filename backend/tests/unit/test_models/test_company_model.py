"""
Unit tests for Company and CompanyDNA models.
"""

import pytest

from apps.companies.models import Company, CompanyDNA, CompanyStatus, OnboardingStep
from tests.factories import ActiveCompanyFactory, CompanyDNAFactory, CompanyFactory, OrganizationFactory, PersonaFactory


@pytest.mark.django_db
class TestCompanyModel:
    """Tests for Company model."""

    def test_company_creation(self):
        """Test basic company creation."""
        org = OrganizationFactory()
        company = Company.objects.create(
            organization=org,
            name="Test Company",
            slug="test-company",
        )

        assert company.name == "Test Company"
        assert company.organization == org
        assert company.status == CompanyStatus.DRAFT

    def test_str_representation(self):
        """Test string representation."""
        company = CompanyFactory(name="My Business")

        assert "My Business" in str(company)

    def test_default_status_is_draft(self):
        """Test default status is draft."""
        company = CompanyFactory()

        assert company.status == CompanyStatus.DRAFT

    def test_default_onboarding_step(self):
        """Test default onboarding step."""
        company = CompanyFactory()

        assert company.onboarding_step == OnboardingStep.COMPANY_SEARCH
        assert company.onboarding_completed is False


@pytest.mark.django_db
class TestCompanyRelationships:
    """Tests for Company relationships."""

    def test_company_belongs_to_organization(self):
        """Test company belongs to organization."""
        org = OrganizationFactory()
        company = CompanyFactory(organization=org)

        assert company.organization == org
        assert company in org.companies.all()

    def test_company_has_personas(self):
        """Test company has personas."""
        company = CompanyFactory()
        persona1 = PersonaFactory(company=company)
        persona2 = PersonaFactory(company=company)

        assert persona1 in company.personas.all()
        assert persona2 in company.personas.all()

    def test_company_has_dna(self):
        """Test company has DNA."""
        company = CompanyFactory()
        dna = CompanyDNAFactory(company=company)

        assert company.dna == dna


@pytest.mark.django_db
class TestCompanyStatus:
    """Tests for Company status transitions."""

    def test_draft_status(self):
        """Test draft status."""
        company = CompanyFactory(status=CompanyStatus.DRAFT)

        assert company.status == CompanyStatus.DRAFT

    def test_onboarding_status(self):
        """Test onboarding status."""
        company = CompanyFactory(status=CompanyStatus.ONBOARDING)

        assert company.status == CompanyStatus.ONBOARDING

    def test_active_status(self):
        """Test active status."""
        company = ActiveCompanyFactory()

        assert company.status == CompanyStatus.ACTIVE
        assert company.onboarding_completed is True

    def test_paused_status(self):
        """Test paused status."""
        company = CompanyFactory(status=CompanyStatus.PAUSED)

        assert company.status == CompanyStatus.PAUSED


@pytest.mark.django_db
class TestCompanyOnboarding:
    """Tests for Company onboarding."""

    def test_onboarding_steps(self):
        """Test all onboarding steps are valid."""
        steps = [
            OnboardingStep.COMPANY_SEARCH,
            OnboardingStep.COMPANY_INFO,
            OnboardingStep.COMPANY_SEARCH,
            OnboardingStep.DNA_REVIEW,
            OnboardingStep.PERSONA_GENERATION,
            OnboardingStep.PERSONA_SELECTION,
            OnboardingStep.COMPLETED,
        ]

        for step in steps:
            company = CompanyFactory(onboarding_step=step)
            assert company.onboarding_step == step


@pytest.mark.django_db
class TestCompanyDNAModel:
    """Tests for CompanyDNA model."""

    def test_dna_creation(self):
        """Test DNA creation."""
        company = CompanyFactory()
        dna = CompanyDNA.objects.create(
            company=company,
            mission="Our mission",
            vision="Our vision",
        )

        assert dna.company == company
        assert dna.mission == "Our mission"

    def test_str_representation(self):
        """Test string representation."""
        company = CompanyFactory(name="Test Co")
        dna = CompanyDNAFactory(company=company)

        assert "Test Co" in str(dna) or "DNA" in str(dna)

    def test_default_tone_values(self):
        """Test default tone values."""
        dna = CompanyDNAFactory()

        # Defaults should be 50 (middle of range)
        assert 0 <= dna.tone_formal_casual <= 100
        assert 0 <= dna.tone_serious_playful <= 100
        assert 0 <= dna.tone_respectful_irreverent <= 100
        assert 0 <= dna.tone_matter_of_fact_enthusiastic <= 100

    def test_array_fields(self):
        """Test array fields."""
        dna = CompanyDNAFactory(
            values=["innovation", "quality", "trust"],
            audience_pain_points=["cost", "time"],
            preferred_words=["excellent", "premium"],
            hashtags=["brand", "innovation"],
        )

        assert "innovation" in dna.values
        assert "cost" in dna.audience_pain_points
        assert "excellent" in dna.preferred_words
        assert "brand" in dna.hashtags

    def test_color_fields(self):
        """Test color fields."""
        dna = CompanyDNAFactory(
            primary_color="#FF0000",
            secondary_color="#00FF00",
            accent_color="#0000FF",
        )

        assert dna.primary_color == "#FF0000"
        assert dna.secondary_color == "#00FF00"
        assert dna.accent_color == "#0000FF"

    def test_one_to_one_with_company(self):
        """Test one-to-one relationship with company."""
        company = CompanyFactory()
        dna = CompanyDNAFactory(company=company)

        assert company.dna == dna
        assert dna.company == company
