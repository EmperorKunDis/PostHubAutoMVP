"""
Unit tests for company services.
"""

import pytest

from apps.companies.models import Company, CompanyDNA, CompanyStatus, OnboardingStep
from apps.companies.services import (
    company_advance_onboarding,
    company_create,
    company_delete,
    company_dna_update,
    company_update,
    company_update_status,
    set_google_place_data,
)
from apps.core.exceptions import SubscriptionLimitException
from tests.factories import CompanyDNAFactory, CompanyFactory, OrganizationFactory


@pytest.mark.django_db
class TestCompanyCreate:
    """Tests for company_create service."""

    def test_creates_company_successfully(self):
        """Test creating a company within limit."""
        org = OrganizationFactory(max_companies=2)

        company = company_create(
            organization=org,
            name="Test Company",
            website="https://test.com",
        )

        assert company.name == "Test Company"
        assert company.organization == org
        assert company.status == CompanyStatus.DRAFT
        assert company.website == "https://test.com"

    def test_creates_company_with_all_fields(self):
        """Test creating a company with all optional fields."""
        org = OrganizationFactory(max_companies=1)

        company = company_create(
            organization=org,
            name="Full Company",
            website="https://full.com",
            industry="Technology",
            description="A technology company",
        )

        assert company.industry == "Technology"
        assert company.description == "A technology company"

    def test_creates_company_dna_automatically(self):
        """Test that CompanyDNA is created automatically."""
        org = OrganizationFactory()

        company = company_create(
            organization=org,
            name="Test Company",
        )

        assert hasattr(company, "dna")
        assert company.dna is not None
        assert isinstance(company.dna, CompanyDNA)

    def test_generates_unique_slug(self):
        """Test that unique slug is generated from name."""
        org = OrganizationFactory(max_companies=5)

        company1 = company_create(organization=org, name="My Company")
        company2 = company_create(organization=org, name="My Company")
        company3 = company_create(organization=org, name="My Company")

        assert company1.slug == "my-company"
        assert company2.slug == "my-company-1"
        assert company3.slug == "my-company-2"

    def test_raises_exception_when_limit_exceeded(self):
        """Test that creating company over limit raises exception."""
        org = OrganizationFactory(max_companies=1)
        CompanyFactory(organization=org)  # First company

        with pytest.raises(SubscriptionLimitException):
            company_create(
                organization=org,
                name="Second Company",
            )

    def test_respects_addon_limit(self):
        """Test that extra company addon is respected."""
        org = OrganizationFactory(max_companies=1, extra_companies_addon=1)
        CompanyFactory(organization=org)  # First (base)

        # Should succeed because of addon
        company = company_create(
            organization=org,
            name="Second Company",
        )

        assert company.name == "Second Company"

    def test_sets_default_onboarding_step(self):
        """Test that onboarding step is set to COMPANY_SEARCH."""
        org = OrganizationFactory()

        company = company_create(
            organization=org,
            name="Test Company",
        )

        assert company.onboarding_step == OnboardingStep.COMPANY_SEARCH
        assert company.onboarding_completed is False


@pytest.mark.django_db
class TestCompanyUpdate:
    """Tests for company_update service."""

    def test_updates_name(self):
        """Test updating company name."""
        company = CompanyFactory(name="Old Name")

        updated = company_update(company=company, name="New Name")

        assert updated.name == "New Name"

    def test_updates_website(self):
        """Test updating website."""
        company = CompanyFactory(website="https://old.com")

        updated = company_update(company=company, website="https://new.com")

        assert updated.website == "https://new.com"

    def test_updates_multiple_fields(self):
        """Test updating multiple fields at once."""
        company = CompanyFactory()

        updated = company_update(
            company=company,
            name="Updated Name",
            industry="Finance",
            description="New description",
        )

        assert updated.name == "Updated Name"
        assert updated.industry == "Finance"
        assert updated.description == "New description"

    def test_updates_social_urls(self):
        """Test updating social media URLs."""
        company = CompanyFactory()

        updated = company_update(
            company=company,
            facebook_url="https://facebook.com/test",
            instagram_url="https://instagram.com/test",
            linkedin_url="https://linkedin.com/company/test",
            twitter_url="https://twitter.com/test",
        )

        assert updated.facebook_url == "https://facebook.com/test"
        assert updated.instagram_url == "https://instagram.com/test"
        assert updated.linkedin_url == "https://linkedin.com/company/test"
        assert updated.twitter_url == "https://twitter.com/test"

    def test_no_change_with_none_values(self):
        """Test that None values don't change existing data."""
        company = CompanyFactory(name="Original", website="https://original.com")

        updated = company_update(company=company)

        assert updated.name == "Original"
        assert updated.website == "https://original.com"


@pytest.mark.django_db
class TestCompanyUpdateStatus:
    """Tests for company_update_status service."""

    def test_updates_status_to_active(self):
        """Test updating status to active."""
        company = CompanyFactory(status=CompanyStatus.DRAFT)

        updated = company_update_status(company=company, status=CompanyStatus.ACTIVE)

        assert updated.status == CompanyStatus.ACTIVE

    def test_updates_status_to_paused(self):
        """Test updating status to paused."""
        company = CompanyFactory(status=CompanyStatus.ACTIVE)

        updated = company_update_status(company=company, status=CompanyStatus.PAUSED)

        assert updated.status == CompanyStatus.PAUSED


@pytest.mark.django_db
class TestCompanyAdvanceOnboarding:
    """Tests for company_advance_onboarding service."""

    def test_advances_to_next_step(self):
        """Test advancing to next onboarding step."""
        company = CompanyFactory(onboarding_step=OnboardingStep.COMPANY_SEARCH)

        updated = company_advance_onboarding(
            company=company,
            step=OnboardingStep.COMPANY_SEARCH,
        )

        assert updated.onboarding_step == OnboardingStep.COMPANY_SEARCH

    def test_completes_onboarding(self):
        """Test completing onboarding sets flags."""
        company = CompanyFactory(
            status=CompanyStatus.DRAFT,
            onboarding_completed=False,
        )

        updated = company_advance_onboarding(
            company=company,
            step=OnboardingStep.COMPLETED,
        )

        assert updated.onboarding_step == OnboardingStep.COMPLETED
        assert updated.onboarding_completed is True
        assert updated.status == CompanyStatus.ACTIVE


@pytest.mark.django_db
class TestCompanyDNAUpdate:
    """Tests for company_dna_update service."""

    def test_updates_mission(self):
        """Test updating DNA mission."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company, mission="Old mission")

        dna = company_dna_update(company=company, mission="New mission")

        assert dna.mission == "New mission"

    def test_updates_values(self):
        """Test updating DNA values list."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company, values=["old"])

        dna = company_dna_update(company=company, values=["innovation", "quality", "trust"])

        assert dna.values == ["innovation", "quality", "trust"]

    def test_creates_dna_if_not_exists(self):
        """Test that DNA is created if it doesn't exist."""
        company = CompanyFactory()
        # Ensure no DNA exists
        if hasattr(company, "dna") and company.dna:
            company.dna.delete()

        dna = company_dna_update(
            company=company,
            mission="New mission",
            vision="New vision",
        )

        assert dna.mission == "New mission"
        assert dna.vision == "New vision"

    def test_updates_tone_settings(self):
        """Test updating tone settings."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)

        dna = company_dna_update(
            company=company,
            tone_formal_casual=30,
            tone_serious_playful=70,
            tone_respectful_irreverent=40,
            tone_matter_of_fact_enthusiastic=80,
        )

        assert dna.tone_formal_casual == 30
        assert dna.tone_serious_playful == 70
        assert dna.tone_respectful_irreverent == 40
        assert dna.tone_matter_of_fact_enthusiastic == 80

    def test_updates_visual_identity(self):
        """Test updating visual identity."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)

        dna = company_dna_update(
            company=company,
            primary_color="#FF0000",
            secondary_color="#00FF00",
            accent_color="#0000FF",
        )

        assert dna.primary_color == "#FF0000"
        assert dna.secondary_color == "#00FF00"
        assert dna.accent_color == "#0000FF"


@pytest.mark.django_db
class TestCompanyDelete:
    """Tests for company_delete service."""

    def test_deletes_company(self):
        """Test deleting a company."""
        company = CompanyFactory()
        company_id = company.id

        company_delete(company=company)

        assert not Company.objects.filter(id=company_id).exists()

    def test_deletes_related_dna(self):
        """Test that DNA is deleted with company."""
        company = CompanyFactory()
        CompanyDNAFactory(company=company)
        company_id = company.id

        company_delete(company=company)

        assert not CompanyDNA.objects.filter(company_id=company_id).exists()


@pytest.mark.django_db
class TestSetGooglePlaceData:
    """Tests for set_google_place_data service."""

    def test_sets_google_place_data(self):
        """Test setting Google Places data."""
        company = CompanyFactory()

        updated = set_google_place_data(
            company=company,
            place_id="ChIJ123abc",
            name="New Name",
            address="123 Main St",
            city="Prague",
            country="Czech Republic",
            website="https://newsite.com",
            phone="+420123456789",
        )

        assert updated.google_place_id == "ChIJ123abc"
        assert updated.name == "New Name"
        assert updated.address == "123 Main St"
        assert updated.city == "Prague"
        assert updated.country == "Czech Republic"
        assert updated.website == "https://newsite.com"
        assert updated.phone == "+420123456789"

    def test_only_sets_provided_fields(self):
        """Test that only provided fields are updated."""
        company = CompanyFactory(name="Original Name", website="https://original.com")

        updated = set_google_place_data(
            company=company,
            place_id="ChIJ123abc",
        )

        assert updated.google_place_id == "ChIJ123abc"
        assert updated.name == "Original Name"
        assert updated.website == "https://original.com"
