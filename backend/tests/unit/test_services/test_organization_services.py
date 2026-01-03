"""
Unit tests for organization services.
"""

from datetime import timedelta

from django.utils import timezone

import pytest

from apps.organizations.models import SubscriptionPlan, SubscriptionStatus
from apps.organizations.services import (
    check_and_expire_trials,
    organization_add_extra_company_addon,
    organization_cancel_subscription,
    organization_create,
    organization_update,
    organization_update_stripe_customer,
    organization_update_subscription,
    organization_upgrade_plan,
    reset_monthly_post_counters,
)
from tests.factories import OrganizationFactory, SupervisorUserFactory, TrialOrganizationFactory


@pytest.mark.django_db
class TestOrganizationCreate:
    """Tests for organization_create service."""

    def test_creates_organization_with_owner(self):
        """Test that organization is created with owner."""
        owner = SupervisorUserFactory()

        org = organization_create(
            owner=owner,
            name="Test Organization",
        )

        assert org.owner == owner
        assert org.name == "Test Organization"

    def test_creates_trial_by_default(self):
        """Test that organization starts on trial by default."""
        owner = SupervisorUserFactory()

        org = organization_create(
            owner=owner,
            name="Test Org",
        )

        assert org.subscription_plan == SubscriptionPlan.TRIAL
        assert org.subscription_status == SubscriptionStatus.TRIALING
        assert org.trial_started_at is not None
        assert org.trial_ends_at is not None

    def test_trial_lasts_14_days(self):
        """Test that trial lasts 14 days."""
        owner = SupervisorUserFactory()

        org = organization_create(
            owner=owner,
            name="Test Org",
        )

        expected_end = org.trial_started_at + timedelta(days=14)
        assert abs((org.trial_ends_at - expected_end).total_seconds()) < 1

    def test_generates_unique_slug(self):
        """Test that slug is generated from name."""
        owner = SupervisorUserFactory()

        org = organization_create(
            owner=owner,
            name="My Company Name!",
        )

        assert org.slug == "my-company-name"

    def test_handles_duplicate_slugs(self):
        """Test that duplicate slugs are handled."""
        owner1 = SupervisorUserFactory()
        owner2 = SupervisorUserFactory()

        org1 = organization_create(owner=owner1, name="Test Org")
        org2 = organization_create(owner=owner2, name="Test Org")

        assert org1.slug == "test-org"
        assert org2.slug == "test-org-1"

    def test_creates_with_specific_plan(self):
        """Test creation with specific plan."""
        owner = SupervisorUserFactory()

        org = organization_create(
            owner=owner,
            name="Pro Org",
            subscription_plan=SubscriptionPlan.PRO,
        )

        assert org.subscription_plan == SubscriptionPlan.PRO
        assert org.subscription_status == SubscriptionStatus.ACTIVE
        assert org.max_companies == 2

    def test_sets_max_companies_from_plan(self):
        """Test that max_companies is set from plan limits."""
        owner = SupervisorUserFactory()

        trial_org = organization_create(
            owner=owner,
            name="Trial",
            subscription_plan=SubscriptionPlan.TRIAL,
        )
        assert trial_org.max_companies == 1

        owner2 = SupervisorUserFactory()
        ultimate_org = organization_create(
            owner=owner2,
            name="Ultimate",
            subscription_plan=SubscriptionPlan.ULTIMATE,
        )
        assert ultimate_org.max_companies == 3


@pytest.mark.django_db
class TestOrganizationUpdate:
    """Tests for organization_update service."""

    def test_updates_name(self):
        """Test updating organization name."""
        org = OrganizationFactory(name="Old Name")

        result = organization_update(organization=org, name="New Name")

        assert result.name == "New Name"
        org.refresh_from_db()
        assert org.name == "New Name"

    def test_no_update_if_no_params(self):
        """Test no changes if no params provided."""
        org = OrganizationFactory(name="Original")

        result = organization_update(organization=org)

        assert result.name == "Original"


@pytest.mark.django_db
class TestOrganizationUpgradePlan:
    """Tests for organization_upgrade_plan service."""

    def test_upgrades_from_trial_to_basic(self):
        """Test upgrading from trial to basic."""
        org = TrialOrganizationFactory()
        assert org.subscription_plan == SubscriptionPlan.TRIAL

        result = organization_upgrade_plan(
            organization=org,
            new_plan=SubscriptionPlan.BASIC,
        )

        assert result.subscription_plan == SubscriptionPlan.BASIC
        assert result.subscription_status == SubscriptionStatus.ACTIVE
        assert result.max_companies == 1

    def test_upgrades_from_basic_to_pro(self):
        """Test upgrading from basic to pro."""
        org = OrganizationFactory(
            subscription_plan=SubscriptionPlan.BASIC,
            max_companies=1,
        )

        result = organization_upgrade_plan(
            organization=org,
            new_plan=SubscriptionPlan.PRO,
        )

        assert result.subscription_plan == SubscriptionPlan.PRO
        assert result.max_companies == 2

    def test_upgrades_to_ultimate(self):
        """Test upgrading to ultimate."""
        org = OrganizationFactory(subscription_plan=SubscriptionPlan.BASIC)

        result = organization_upgrade_plan(
            organization=org,
            new_plan=SubscriptionPlan.ULTIMATE,
        )

        assert result.subscription_plan == SubscriptionPlan.ULTIMATE
        assert result.max_companies == 3

    def test_invalid_plan_raises_error(self):
        """Test that invalid plan raises ValueError."""
        org = OrganizationFactory()

        with pytest.raises(ValueError, match="Invalid plan"):
            organization_upgrade_plan(organization=org, new_plan="invalid_plan")


@pytest.mark.django_db
class TestOrganizationAddExtraCompanyAddon:
    """Tests for organization_add_extra_company_addon service."""

    def test_adds_one_extra_company(self):
        """Test adding one extra company addon."""
        org = OrganizationFactory(extra_companies_addon=0)

        result = organization_add_extra_company_addon(organization=org)

        assert result.extra_companies_addon == 1
        org.refresh_from_db()
        assert org.extra_companies_addon == 1

    def test_adds_multiple_extra_companies(self):
        """Test adding multiple extra companies."""
        org = OrganizationFactory(extra_companies_addon=0)

        result = organization_add_extra_company_addon(
            organization=org,
            quantity=3,
        )

        assert result.extra_companies_addon == 3

    def test_accumulates_with_existing_addons(self):
        """Test that addons accumulate."""
        org = OrganizationFactory(extra_companies_addon=2)

        result = organization_add_extra_company_addon(organization=org)

        assert result.extra_companies_addon == 3


@pytest.mark.django_db
class TestOrganizationUpdateStripeCustomer:
    """Tests for organization_update_stripe_customer service."""

    def test_updates_stripe_customer_id(self):
        """Test updating Stripe customer ID."""
        org = OrganizationFactory(stripe_customer_id="cus_old_123")

        result = organization_update_stripe_customer(
            organization=org,
            stripe_customer_id="cus_abc123",
        )

        assert result.stripe_customer_id == "cus_abc123"
        org.refresh_from_db()
        assert org.stripe_customer_id == "cus_abc123"


@pytest.mark.django_db
class TestOrganizationUpdateSubscription:
    """Tests for organization_update_subscription service."""

    def test_updates_subscription_id_and_status(self):
        """Test updating subscription details."""
        org = OrganizationFactory()

        result = organization_update_subscription(
            organization=org,
            stripe_subscription_id="sub_xyz789",
            status=SubscriptionStatus.ACTIVE,
        )

        assert result.stripe_subscription_id == "sub_xyz789"
        assert result.subscription_status == SubscriptionStatus.ACTIVE

    def test_updates_plan_if_provided(self):
        """Test updating plan along with subscription."""
        org = OrganizationFactory(
            subscription_plan=SubscriptionPlan.BASIC,
            max_companies=1,
        )

        result = organization_update_subscription(
            organization=org,
            stripe_subscription_id="sub_xyz789",
            status=SubscriptionStatus.ACTIVE,
            plan=SubscriptionPlan.PRO,
        )

        assert result.subscription_plan == SubscriptionPlan.PRO
        assert result.max_companies == 2

    def test_handles_past_due_status(self):
        """Test handling past_due status."""
        org = OrganizationFactory()

        result = organization_update_subscription(
            organization=org,
            stripe_subscription_id="sub_xyz",
            status=SubscriptionStatus.PAST_DUE,
        )

        assert result.subscription_status == SubscriptionStatus.PAST_DUE


@pytest.mark.django_db
class TestOrganizationCancelSubscription:
    """Tests for organization_cancel_subscription service."""

    def test_cancels_subscription(self):
        """Test canceling subscription."""
        org = OrganizationFactory(subscription_status=SubscriptionStatus.ACTIVE)

        result = organization_cancel_subscription(organization=org)

        assert result.subscription_status == SubscriptionStatus.CANCELED
        org.refresh_from_db()
        assert org.subscription_status == SubscriptionStatus.CANCELED


@pytest.mark.django_db
class TestCheckAndExpireTrials:
    """Tests for check_and_expire_trials service."""

    def test_expires_past_trial(self):
        """Test that expired trials are canceled."""
        # Create a trial that expired yesterday
        owner = SupervisorUserFactory()
        org = OrganizationFactory(
            owner=owner,
            subscription_status=SubscriptionStatus.TRIALING,
            subscription_plan=SubscriptionPlan.TRIAL,
            trial_ends_at=timezone.now() - timedelta(days=1),
        )

        count = check_and_expire_trials()

        assert count == 1
        org.refresh_from_db()
        assert org.subscription_status == SubscriptionStatus.CANCELED

    def test_does_not_expire_active_trial(self):
        """Test that active trials are not expired."""
        owner = SupervisorUserFactory()
        org = OrganizationFactory(
            owner=owner,
            subscription_status=SubscriptionStatus.TRIALING,
            subscription_plan=SubscriptionPlan.TRIAL,
            trial_ends_at=timezone.now() + timedelta(days=7),
        )

        count = check_and_expire_trials()

        assert count == 0
        org.refresh_from_db()
        assert org.subscription_status == SubscriptionStatus.TRIALING

    def test_does_not_affect_active_subscriptions(self):
        """Test that active subscriptions are not affected."""
        org = OrganizationFactory(subscription_status=SubscriptionStatus.ACTIVE)

        count = check_and_expire_trials()

        assert count == 0
        org.refresh_from_db()
        assert org.subscription_status == SubscriptionStatus.ACTIVE


@pytest.mark.django_db
class TestResetMonthlyPostCounters:
    """Tests for reset_monthly_post_counters service."""

    def test_resets_active_org_counters(self):
        """Test resetting counters for active orgs."""
        org = OrganizationFactory(
            subscription_status=SubscriptionStatus.ACTIVE,
            posts_this_month=15,
        )

        count = reset_monthly_post_counters()

        assert count >= 1
        org.refresh_from_db()
        assert org.posts_this_month == 0

    def test_resets_trial_org_counters(self):
        """Test resetting counters for trial orgs."""
        owner = SupervisorUserFactory()
        org = OrganizationFactory(
            owner=owner,
            subscription_status=SubscriptionStatus.TRIALING,
            posts_this_month=5,
        )

        reset_monthly_post_counters()

        org.refresh_from_db()
        assert org.posts_this_month == 0

    def test_does_not_reset_canceled_orgs(self):
        """Test that canceled orgs are not reset."""
        org = OrganizationFactory(
            subscription_status=SubscriptionStatus.CANCELED,
            posts_this_month=10,
        )

        reset_monthly_post_counters()

        org.refresh_from_db()
        assert org.posts_this_month == 10
