"""
Unit tests for Organization model.
"""

import pytest

from apps.organizations.models import Organization, SubscriptionPlan, SubscriptionStatus
from tests.factories import (
    CompanyFactory,
    OrganizationFactory,
    ProOrganizationFactory,
    SupervisorUserFactory,
    TrialOrganizationFactory,
    UltimateOrganizationFactory,
)


@pytest.mark.django_db
class TestOrganizationModel:
    """Tests for Organization model."""

    def test_organization_creation(self):
        """Test basic organization creation."""
        owner = SupervisorUserFactory()
        org = Organization.objects.create(
            owner=owner,
            name="Test Org",
            slug="test-org",
        )

        assert org.name == "Test Org"
        assert org.owner == owner

    def test_str_representation(self):
        """Test string representation."""
        org = OrganizationFactory(name="Test Company")

        assert "Test Company" in str(org)


@pytest.mark.django_db
class TestOrganizationSubscription:
    """Tests for Organization subscription methods."""

    def test_is_active_subscription(self):
        """Test subscription status values."""
        active_org = OrganizationFactory(subscription_status=SubscriptionStatus.ACTIVE)
        trial_org = TrialOrganizationFactory()
        canceled_org = OrganizationFactory(subscription_status=SubscriptionStatus.CANCELED)

        assert active_org.subscription_status == SubscriptionStatus.ACTIVE
        assert trial_org.subscription_status == SubscriptionStatus.TRIALING
        assert canceled_org.subscription_status == SubscriptionStatus.CANCELED

    def test_is_trialing(self):
        """Test trialing status."""
        trial_org = TrialOrganizationFactory()
        active_org = OrganizationFactory(subscription_status=SubscriptionStatus.ACTIVE)

        assert trial_org.subscription_status == SubscriptionStatus.TRIALING
        assert active_org.subscription_status == SubscriptionStatus.ACTIVE

    def test_trial_days_remaining(self):
        """Test trial end date is set."""
        trial_org = TrialOrganizationFactory()

        assert trial_org.trial_ends_at is not None


@pytest.mark.django_db
class TestOrganizationLimits:
    """Tests for Organization limit methods."""

    def test_can_add_company_within_limit(self):
        """Test can_add_company returns True when within limit."""
        org = OrganizationFactory(max_companies=2)
        CompanyFactory(organization=org)  # 1 company

        assert org.can_add_company() is True

    def test_can_add_company_at_limit(self):
        """Test can_add_company returns False at limit."""
        org = OrganizationFactory(max_companies=1)
        CompanyFactory(organization=org)

        assert org.can_add_company() is False

    def test_can_add_company_with_addon(self):
        """Test can_add_company respects addons."""
        org = OrganizationFactory(max_companies=1, extra_companies_addon=1)
        CompanyFactory(organization=org)  # Base limit

        assert org.can_add_company() is True  # Addon allows one more

    def test_total_company_limit(self):
        """Test total_company_limit calculation."""
        org = OrganizationFactory(max_companies=2, extra_companies_addon=1)

        assert org.total_company_limit == 3

    def test_company_count(self):
        """Test company_count property."""
        org = OrganizationFactory()
        CompanyFactory(organization=org)
        CompanyFactory(organization=org)

        assert org.companies_count == 2


@pytest.mark.django_db
class TestOrganizationPostLimits:
    """Tests for Organization post limit methods."""

    def test_can_generate_content_within_limit(self):
        """Test can_generate_content within limit."""
        org = ProOrganizationFactory(posts_this_month=10)  # Pro has 50

        assert org.can_generate_content() is True

    def test_can_generate_content_at_limit(self):
        """Test can_generate_content at limit."""
        org = OrganizationFactory(
            subscription_plan=SubscriptionPlan.BASIC,
            posts_this_month=20,  # Basic limit is 20
        )

        assert org.can_generate_content() is False

    def test_ultimate_has_unlimited_posts(self):
        """Test Ultimate plan has unlimited posts."""
        org = UltimateOrganizationFactory(posts_this_month=1000)

        assert org.can_generate_content() is True

    def test_increment_post_count(self):
        """Test increment_post_count method."""
        org = OrganizationFactory(posts_this_month=5)

        org.increment_post_count()

        org.refresh_from_db()
        assert org.posts_this_month == 6


@pytest.mark.django_db
class TestOrganizationPlanLimits:
    """Tests for Organization plan limit methods."""

    def test_get_plan_limits_trial(self):
        """Test get_plan_limits for trial."""
        org = TrialOrganizationFactory()

        limits = org.get_plan_limits()

        assert limits["max_companies"] == 1
        assert limits["max_personas_per_company"] == 2
        assert limits["max_posts_per_month"] == 8

    def test_get_plan_limits_basic(self):
        """Test get_plan_limits for basic."""
        org = OrganizationFactory(subscription_plan=SubscriptionPlan.BASIC)

        limits = org.get_plan_limits()

        assert limits["max_companies"] == 1
        assert limits["max_personas_per_company"] == 3
        assert limits["max_posts_per_month"] == 20

    def test_get_plan_limits_pro(self):
        """Test get_plan_limits for pro."""
        org = ProOrganizationFactory()

        limits = org.get_plan_limits()

        assert limits["max_companies"] == 2
        assert limits["max_personas_per_company"] == 6
        assert limits["max_posts_per_month"] == 50

    def test_get_plan_limits_ultimate(self):
        """Test get_plan_limits for ultimate."""
        org = UltimateOrganizationFactory()

        limits = org.get_plan_limits()

        assert limits["max_companies"] == 3
        assert limits["max_personas_per_company"] == 12
        # Ultimate has unlimited posts

    def test_max_personas_per_company(self):
        """Test max_personas_per_company property."""
        basic = OrganizationFactory(subscription_plan=SubscriptionPlan.BASIC)
        pro = ProOrganizationFactory()

        assert basic.max_personas_per_company == 3
        assert pro.max_personas_per_company == 6

    def test_max_posts_per_month(self):
        """Test max_posts_per_month property."""
        basic = OrganizationFactory(subscription_plan=SubscriptionPlan.BASIC)

        assert basic.max_posts_per_month == 20
