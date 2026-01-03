"""
Billing services for PostHub.

Services for Stripe integration:
- StripeService: Main Stripe operations
- Subscription management functions
- Add-on management functions
"""

import logging
from decimal import Decimal
from typing import Optional

from django.conf import settings
from django.db import transaction
from django.utils import timezone

import stripe

from apps.organizations.models import Organization, SubscriptionStatus

from .models import AddOn, Invoice, OrganizationAddOn, SubscriptionPlan

logger = logging.getLogger(__name__)

# Initialize Stripe with appropriate key based on mode
stripe.api_key = settings.STRIPE_SECRET_KEY


class StripeService:
    """
    Service class for Stripe operations.

    Handles:
    - Customer creation
    - Checkout session creation
    - Customer portal
    - Add-on management
    """

    @staticmethod
    def create_customer(*, organization: Organization, user) -> str:
        """
        Create a Stripe customer for an organization.

        Args:
            organization: The organization to create a customer for
            user: The user (supervisor) associated with the organization

        Returns:
            Stripe customer ID
        """
        try:
            customer = stripe.Customer.create(
                email=user.email,
                name=organization.name,
                metadata={
                    "organization_id": str(organization.id),
                    "user_id": str(user.id),
                    "platform": "posthub",
                },
            )
            logger.info(f"Created Stripe customer {customer.id} for organization {organization.id}")
            return customer.id
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error creating customer: {e}")
            raise

    @staticmethod
    def create_checkout_session(
        *,
        organization: Organization,
        plan: SubscriptionPlan,
        billing_cycle: str,  # 'monthly' | 'yearly'
        success_url: str,
        cancel_url: str,
    ) -> str:
        """
        Create a Stripe Checkout Session for subscription.

        Args:
            organization: The organization subscribing
            plan: The subscription plan
            billing_cycle: 'monthly' or 'yearly'
            success_url: URL to redirect on success
            cancel_url: URL to redirect on cancel

        Returns:
            Checkout session URL
        """
        price_id = plan.stripe_price_yearly if billing_cycle == "yearly" else plan.stripe_price_monthly

        if not price_id:
            raise ValueError(f"No Stripe price configured for {plan.code} ({billing_cycle})")

        try:
            session_params = {
                "customer": organization.stripe_customer_id,
                "payment_method_types": ["card"],
                "line_items": [{"price": price_id, "quantity": 1}],
                "mode": "subscription",
                "success_url": success_url,
                "cancel_url": cancel_url,
                "subscription_data": {
                    "metadata": {
                        "organization_id": str(organization.id),
                        "plan_code": plan.code,
                    },
                },
                "allow_promotion_codes": True,
                "billing_address_collection": "required",
                "customer_update": {
                    "address": "auto",
                    "name": "auto",
                },
            }

            # Add trial period for new subscriptions
            if plan.trial_days > 0 and organization.subscription_status == SubscriptionStatus.TRIALING:
                session_params["subscription_data"]["trial_period_days"] = plan.trial_days

            session = stripe.checkout.Session.create(**session_params)
            logger.info(f"Created checkout session {session.id} for organization {organization.id}")
            return session.url

        except stripe.error.StripeError as e:
            logger.error(f"Stripe error creating checkout session: {e}")
            raise

    @staticmethod
    def create_portal_session(*, organization: Organization, return_url: str) -> str:
        """
        Create a Stripe Customer Portal session.

        Allows customers to manage their subscription self-service:
        - Update payment method
        - View invoices
        - Cancel subscription

        Args:
            organization: The organization
            return_url: URL to return to after portal session

        Returns:
            Portal session URL
        """
        if not organization.stripe_customer_id:
            raise ValueError("Organization has no Stripe customer ID")

        try:
            session = stripe.billing_portal.Session.create(
                customer=organization.stripe_customer_id,
                return_url=return_url,
            )
            logger.info(f"Created portal session for organization {organization.id}")
            return session.url

        except stripe.error.StripeError as e:
            logger.error(f"Stripe error creating portal session: {e}")
            raise

    @staticmethod
    def add_subscription_item(
        *,
        organization: Organization,
        addon: AddOn,
        quantity: int = 1,
    ) -> str:
        """
        Add an add-on to an existing subscription.

        Args:
            organization: The organization
            addon: The add-on to add
            quantity: Number of units

        Returns:
            Stripe subscription item ID
        """
        if not organization.stripe_subscription_id:
            raise ValueError("Organization has no active subscription")

        if not addon.stripe_price_id:
            raise ValueError(f"Add-on {addon.code} has no Stripe price configured")

        try:
            subscription_item = stripe.SubscriptionItem.create(
                subscription=organization.stripe_subscription_id,
                price=addon.stripe_price_id,
                quantity=quantity,
            )
            logger.info(
                f"Added subscription item {subscription_item.id} "
                f"for addon {addon.code} to organization {organization.id}"
            )
            return subscription_item.id

        except stripe.error.StripeError as e:
            logger.error(f"Stripe error adding subscription item: {e}")
            raise

    @staticmethod
    def update_subscription_item(
        *,
        subscription_item_id: str,
        quantity: int,
    ) -> None:
        """
        Update quantity of a subscription item.

        Args:
            subscription_item_id: Stripe subscription item ID
            quantity: New quantity
        """
        try:
            stripe.SubscriptionItem.modify(
                subscription_item_id,
                quantity=quantity,
            )
            logger.info(f"Updated subscription item {subscription_item_id} quantity to {quantity}")

        except stripe.error.StripeError as e:
            logger.error(f"Stripe error updating subscription item: {e}")
            raise

    @staticmethod
    def cancel_subscription(
        *,
        organization: Organization,
        at_period_end: bool = True,
    ) -> None:
        """
        Cancel a subscription.

        Args:
            organization: The organization
            at_period_end: If True, cancel at end of billing period
        """
        if not organization.stripe_subscription_id:
            raise ValueError("Organization has no subscription to cancel")

        try:
            if at_period_end:
                stripe.Subscription.modify(
                    organization.stripe_subscription_id,
                    cancel_at_period_end=True,
                )
                logger.info(f"Scheduled cancellation for organization {organization.id}")
            else:
                stripe.Subscription.cancel(organization.stripe_subscription_id)
                logger.info(f"Immediately canceled subscription for organization {organization.id}")

        except stripe.error.StripeError as e:
            logger.error(f"Stripe error canceling subscription: {e}")
            raise

    @staticmethod
    def reactivate_subscription(*, organization: Organization) -> None:
        """
        Reactivate a subscription scheduled for cancellation.

        Args:
            organization: The organization
        """
        if not organization.stripe_subscription_id:
            raise ValueError("Organization has no subscription to reactivate")

        try:
            stripe.Subscription.modify(
                organization.stripe_subscription_id,
                cancel_at_period_end=False,
            )
            logger.info(f"Reactivated subscription for organization {organization.id}")

        except stripe.error.StripeError as e:
            logger.error(f"Stripe error reactivating subscription: {e}")
            raise

    @staticmethod
    def get_subscription(*, subscription_id: str) -> dict:
        """
        Get subscription details from Stripe.

        Args:
            subscription_id: Stripe subscription ID

        Returns:
            Subscription object
        """
        try:
            return stripe.Subscription.retrieve(subscription_id)
        except stripe.error.StripeError as e:
            logger.error(f"Stripe error retrieving subscription: {e}")
            raise


# =============================================================================
# Subscription Management Functions
# =============================================================================


@transaction.atomic
def subscription_activate(
    *,
    organization: Organization,
    plan: SubscriptionPlan,
    stripe_subscription_id: str,
) -> Organization:
    """
    Activate a subscription after successful payment.

    Args:
        organization: The organization
        plan: The subscription plan
        stripe_subscription_id: Stripe subscription ID

    Returns:
        Updated organization
    """
    organization.subscription_status = SubscriptionStatus.ACTIVE
    organization.subscription_plan = plan.code
    organization.stripe_subscription_id = stripe_subscription_id
    organization.max_companies = plan.max_companies
    organization.trial_ends_at = None  # Clear trial
    organization.save(
        update_fields=[
            "subscription_status",
            "subscription_plan",
            "stripe_subscription_id",
            "max_companies",
            "trial_ends_at",
            "updated_at",
        ]
    )

    logger.info(
        f"Activated subscription for organization {organization.id}: "
        f"plan={plan.code}, stripe_id={stripe_subscription_id}"
    )
    return organization


@transaction.atomic
def subscription_cancel(*, organization: Organization) -> Organization:
    """
    Mark subscription as canceling (will end at period end).

    Args:
        organization: The organization

    Returns:
        Updated organization
    """
    StripeService.cancel_subscription(organization=organization, at_period_end=True)

    organization.subscription_status = SubscriptionStatus.CANCELED
    organization.save(update_fields=["subscription_status", "updated_at"])

    logger.info(f"Scheduled subscription cancellation for organization {organization.id}")
    return organization


@transaction.atomic
def subscription_update_status(
    *,
    organization: Organization,
    status: str,
) -> Organization:
    """
    Update subscription status.

    Args:
        organization: The organization
        status: New status

    Returns:
        Updated organization
    """
    organization.subscription_status = status
    organization.save(update_fields=["subscription_status", "updated_at"])

    logger.info(f"Updated subscription status for organization {organization.id} to {status}")
    return organization


@transaction.atomic
def subscription_upgrade(
    *,
    organization: Organization,
    new_plan: SubscriptionPlan,
) -> Organization:
    """
    Upgrade subscription to a new plan.

    Args:
        organization: The organization
        new_plan: The new plan

    Returns:
        Updated organization
    """
    organization.subscription_plan = new_plan.code
    organization.max_companies = new_plan.max_companies
    organization.save(
        update_fields=[
            "subscription_plan",
            "max_companies",
            "updated_at",
        ]
    )

    logger.info(f"Upgraded organization {organization.id} to plan {new_plan.code}")
    return organization


# =============================================================================
# Add-on Management Functions
# =============================================================================


@transaction.atomic
def addon_purchase(
    *,
    organization: Organization,
    addon: AddOn,
    quantity: int = 1,
) -> OrganizationAddOn:
    """
    Purchase an add-on for an organization.

    Args:
        organization: The organization
        addon: The add-on to purchase
        quantity: Number of units

    Returns:
        Created OrganizationAddOn
    """
    # Check if already exists
    existing = OrganizationAddOn.objects.filter(
        organization=organization,
        addon=addon,
        is_active=True,
    ).first()

    if existing:
        # Update quantity
        new_quantity = existing.quantity + quantity
        if addon.max_quantity and new_quantity > addon.max_quantity:
            raise ValueError(f"Cannot exceed max quantity of {addon.max_quantity}")

        StripeService.update_subscription_item(
            subscription_item_id=existing.stripe_subscription_item_id,
            quantity=new_quantity,
        )
        existing.quantity = new_quantity
        existing.save(update_fields=["quantity", "updated_at"])

        org_addon = existing
    else:
        # Create new
        stripe_item_id = StripeService.add_subscription_item(
            organization=organization,
            addon=addon,
            quantity=quantity,
        )

        org_addon = OrganizationAddOn.objects.create(
            organization=organization,
            addon=addon,
            quantity=quantity,
            stripe_subscription_item_id=stripe_item_id,
        )

    # Apply add-on benefits
    _apply_addon_benefits(organization=organization, addon=addon, quantity=quantity)

    logger.info(f"Added addon {addon.code} x{quantity} to organization {organization.id}")
    return org_addon


def _apply_addon_benefits(
    *,
    organization: Organization,
    addon: AddOn,
    quantity: int,
) -> None:
    """
    Apply benefits from an add-on purchase.

    Args:
        organization: The organization
        addon: The add-on
        quantity: Number of units purchased
    """
    if addon.provides_extra_companies > 0:
        organization.extra_companies_addon += addon.provides_extra_companies * quantity
        organization.save(update_fields=["extra_companies_addon", "updated_at"])


# =============================================================================
# Invoice Management Functions
# =============================================================================


@transaction.atomic
def invoice_create_or_update(
    *,
    organization: Organization,
    stripe_invoice: dict,
) -> Invoice:
    """
    Create or update an invoice from Stripe webhook data.

    Args:
        organization: The organization
        stripe_invoice: Stripe invoice object

    Returns:
        Created or updated Invoice
    """
    defaults = {
        "organization": organization,
        "stripe_subscription_id": stripe_invoice.get("subscription", ""),
        "number": stripe_invoice.get("number", ""),
        "amount": Decimal(stripe_invoice.get("total", 0)) / 100,
        "amount_paid": Decimal(stripe_invoice.get("amount_paid", 0)) / 100,
        "currency": stripe_invoice.get("currency", "czk").upper(),
        "status": stripe_invoice.get("status", "open"),
        "description": stripe_invoice.get("description", ""),
        "invoice_url": stripe_invoice.get("hosted_invoice_url", ""),
        "invoice_pdf": stripe_invoice.get("invoice_pdf", ""),
    }

    # Parse dates
    if stripe_invoice.get("created"):
        defaults["invoice_date"] = timezone.datetime.fromtimestamp(stripe_invoice["created"], tz=timezone.utc)
    if stripe_invoice.get("due_date"):
        defaults["due_date"] = timezone.datetime.fromtimestamp(stripe_invoice["due_date"], tz=timezone.utc)
    if stripe_invoice.get("status_transitions", {}).get("paid_at"):
        defaults["paid_at"] = timezone.datetime.fromtimestamp(
            stripe_invoice["status_transitions"]["paid_at"], tz=timezone.utc
        )
    if stripe_invoice.get("period_start"):
        defaults["period_start"] = timezone.datetime.fromtimestamp(stripe_invoice["period_start"], tz=timezone.utc)
    if stripe_invoice.get("period_end"):
        defaults["period_end"] = timezone.datetime.fromtimestamp(stripe_invoice["period_end"], tz=timezone.utc)

    invoice, created = Invoice.objects.update_or_create(
        stripe_invoice_id=stripe_invoice["id"],
        defaults=defaults,
    )

    action = "Created" if created else "Updated"
    logger.info(f"{action} invoice {invoice.id} for organization {organization.id}")
    return invoice


# =============================================================================
# Utility Functions
# =============================================================================


def ensure_stripe_customer(*, organization: Organization, user) -> str:
    """
    Ensure organization has a Stripe customer ID.

    Creates one if it doesn't exist.

    Args:
        organization: The organization
        user: The user (supervisor)

    Returns:
        Stripe customer ID
    """
    if organization.stripe_customer_id:
        return organization.stripe_customer_id

    customer_id = StripeService.create_customer(
        organization=organization,
        user=user,
    )
    organization.stripe_customer_id = customer_id
    organization.save(update_fields=["stripe_customer_id", "updated_at"])

    return customer_id


def get_plan_by_code(*, code: str) -> Optional[SubscriptionPlan]:
    """
    Get a subscription plan by its code.

    Args:
        code: Plan code (basic, pro, ultimate)

    Returns:
        SubscriptionPlan or None
    """
    try:
        return SubscriptionPlan.objects.get(code=code, is_active=True)
    except SubscriptionPlan.DoesNotExist:
        return None


def get_addon_by_code(*, code: str) -> Optional[AddOn]:
    """
    Get an add-on by its code.

    Args:
        code: Add-on code (extra_company, etc.)

    Returns:
        AddOn or None
    """
    try:
        return AddOn.objects.get(code=code, is_active=True)
    except AddOn.DoesNotExist:
        return None


# =============================================================================
# Usage Tracking Functions
# =============================================================================


def get_or_create_current_usage_record(*, organization: Organization):
    """
    Get or create the usage record for the current billing period.

    Args:
        organization: The organization

    Returns:
        UsageRecord for current period
    """
    from .models import UsageRecord

    now = timezone.now().date()
    period_start = now.replace(day=1)

    # Calculate period end (last day of month)
    if now.month == 12:
        next_month = now.replace(year=now.year + 1, month=1, day=1)
    else:
        next_month = now.replace(month=now.month + 1, day=1)
    period_end = next_month - timezone.timedelta(days=1)

    record, created = UsageRecord.objects.get_or_create(
        organization=organization, period_start=period_start, defaults={"period_end": period_end}
    )

    if created:
        logger.info(f"Created usage record for organization {organization.id} period {period_start}")

    return record


def record_post_generated(*, organization: Organization) -> None:
    """
    Record a post generation in usage tracking.

    Also increments posts_this_month on the organization.

    Args:
        organization: The organization
    """
    # Increment organization counter
    organization.posts_this_month += 1
    organization.save(update_fields=["posts_this_month", "updated_at"])

    # Increment usage record
    record = get_or_create_current_usage_record(organization=organization)
    record.posts_generated += 1
    record.save(update_fields=["posts_generated", "updated_at"])

    logger.debug(f"Recorded post generation for organization {organization.id}")


def record_image_generated(*, organization: Organization) -> None:
    """
    Record an image generation in usage tracking.

    Args:
        organization: The organization
    """
    record = get_or_create_current_usage_record(organization=organization)
    record.images_generated += 1
    record.save(update_fields=["images_generated", "updated_at"])


def record_video_generated(*, organization: Organization) -> None:
    """
    Record a video generation in usage tracking.

    Args:
        organization: The organization
    """
    record = get_or_create_current_usage_record(organization=organization)
    record.videos_generated += 1
    record.save(update_fields=["videos_generated", "updated_at"])


def record_ai_usage(
    *,
    organization: Organization,
    requests: int = 1,
    tokens: int = 0,
) -> None:
    """
    Record AI API usage.

    Args:
        organization: The organization
        requests: Number of AI requests made
        tokens: Number of tokens used
    """
    record = get_or_create_current_usage_record(organization=organization)
    record.ai_requests += requests
    record.ai_tokens_used += tokens
    record.save(update_fields=["ai_requests", "ai_tokens_used", "updated_at"])
