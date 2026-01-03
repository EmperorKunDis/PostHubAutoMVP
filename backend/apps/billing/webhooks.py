"""
Stripe webhook handlers for PostHub.

Handles incoming Stripe webhooks for:
- checkout.session.completed
- invoice.paid
- invoice.payment_failed
- customer.subscription.updated
- customer.subscription.deleted

Idempotency:
All webhook events are tracked in WebhookEvent model to prevent duplicate processing.
If Stripe sends the same event multiple times, we only process it once.
"""

import logging

from django.conf import settings
from django.db import transaction
from django.http import HttpResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

import stripe

from apps.organizations.models import Organization, SubscriptionStatus

from .models import SubscriptionPlan, WebhookEvent
from .services import invoice_create_or_update, subscription_activate, subscription_update_status, subscription_upgrade

logger = logging.getLogger(__name__)


@csrf_exempt
@require_POST
def stripe_webhook(request):
    """
    Main Stripe webhook endpoint.

    Verifies webhook signature and dispatches to appropriate handler.

    SECURITY: Implements idempotency using WebhookEvent model to prevent
    duplicate processing of the same webhook event.
    """
    payload = request.body
    sig_header = request.META.get("HTTP_STRIPE_SIGNATURE")

    if not sig_header:
        logger.warning("Stripe webhook received without signature")
        return HttpResponse(status=400)

    webhook_secret = settings.DJSTRIPE_WEBHOOK_SECRET
    if not webhook_secret:
        logger.error("STRIPE_WEBHOOK_SECRET not configured")
        return HttpResponse(status=500)

    try:
        event = stripe.Webhook.construct_event(payload, sig_header, webhook_secret)
    except ValueError as e:
        logger.error(f"Invalid webhook payload: {e}")
        return HttpResponse(status=400)
    except stripe.error.SignatureVerificationError as e:
        logger.error(f"Invalid webhook signature: {e}")
        return HttpResponse(status=400)

    webhook_id = event["id"]
    event_type = event["type"]

    logger.info(f"Received Stripe webhook: {event_type} ({webhook_id})")

    # IDEMPOTENCY CHECK: Check if we've already processed this webhook
    if WebhookEvent.objects.filter(webhook_id=webhook_id).exists():
        logger.info(f"Webhook {webhook_id} already processed - returning 200 (idempotent)")
        return HttpResponse(status=200)

    # Atomic transaction to ensure webhook is stored and processed once
    with transaction.atomic():
        # Create webhook event record
        webhook_record = WebhookEvent.objects.create(
            webhook_id=webhook_id, event_type=event_type, payload=event, status="pending"
        )

        # Dispatch to handlers
        handlers = {
            "checkout.session.completed": handle_checkout_completed,
            "invoice.paid": handle_invoice_paid,
            "invoice.payment_failed": handle_payment_failed,
            "invoice.created": handle_invoice_created,
            "invoice.updated": handle_invoice_updated,
            "customer.subscription.created": handle_subscription_created,
            "customer.subscription.updated": handle_subscription_updated,
            "customer.subscription.deleted": handle_subscription_deleted,
            "customer.subscription.trial_will_end": handle_trial_will_end,
        }

        handler = handlers.get(event_type)
        if handler:
            try:
                handler(event["data"]["object"])
                webhook_record.mark_processed()
                logger.info(f"Successfully processed webhook {webhook_id}")
            except Exception as e:
                error_msg = f"Error handling webhook {event_type}: {str(e)}"
                logger.exception(error_msg)
                webhook_record.mark_failed(error_msg)
                # Return 200 to prevent Stripe retries for non-critical errors
                # Critical errors should raise and return 500
        else:
            # Unhandled event type - mark as processed but log it
            webhook_record.mark_processed()
            logger.info(f"Unhandled webhook type: {event_type}")

    return HttpResponse(status=200)


def handle_checkout_completed(session: dict) -> None:
    """
    Handle checkout.session.completed event.

    Triggered when a customer completes a Checkout Session.
    This is where we activate the subscription.
    """
    logger.info(f"Processing checkout.session.completed: {session['id']}")

    # Get organization from metadata
    metadata = session.get("subscription_data", {}).get("metadata", {})
    if not metadata:
        # Try session metadata
        metadata = session.get("metadata", {})

    org_id = metadata.get("organization_id")
    plan_code = metadata.get("plan_code")

    if not org_id:
        # Try to get from customer
        customer_id = session.get("customer")
        if customer_id:
            try:
                organization = Organization.objects.get(stripe_customer_id=customer_id)
                org_id = str(organization.id)
            except Organization.DoesNotExist:
                logger.error(f"No organization found for customer {customer_id}")
                return
        else:
            logger.error("No organization_id in checkout session metadata")
            return

    try:
        organization = Organization.objects.get(id=org_id)
    except Organization.DoesNotExist:
        logger.error(f"Organization {org_id} not found")
        return

    # Get subscription ID
    subscription_id = session.get("subscription")
    if not subscription_id:
        logger.error("No subscription ID in checkout session")
        return

    # Get or determine plan
    plan = None
    if plan_code:
        try:
            plan = SubscriptionPlan.objects.get(code=plan_code)
        except SubscriptionPlan.DoesNotExist:
            logger.warning(f"Plan {plan_code} not found, determining from subscription")

    if not plan:
        # Try to determine plan from subscription
        try:
            subscription = stripe.Subscription.retrieve(subscription_id)
            price_id = subscription["items"]["data"][0]["price"]["id"]
            plan = (
                SubscriptionPlan.objects.filter(stripe_price_monthly=price_id).first()
                or SubscriptionPlan.objects.filter(stripe_price_yearly=price_id).first()
            )
        except Exception as e:
            logger.error(f"Could not determine plan: {e}")
            return

    if not plan:
        logger.error("Could not determine subscription plan")
        return

    # Activate subscription
    organization.stripe_subscription_id = subscription_id
    organization.save(update_fields=["stripe_subscription_id"])

    subscription_activate(
        organization=organization,
        plan=plan,
        stripe_subscription_id=subscription_id,
    )

    logger.info(f"Activated subscription for organization {org_id}: plan={plan.code}")


def handle_invoice_paid(invoice: dict) -> None:
    """
    Handle invoice.paid event.

    Triggered when an invoice is paid successfully.
    """
    logger.info(f"Processing invoice.paid: {invoice['id']}")

    customer_id = invoice.get("customer")
    if not customer_id:
        logger.error("No customer ID in invoice")
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        logger.warning(f"No organization found for customer {customer_id}")
        return

    # Create/update invoice record
    invoice_create_or_update(
        organization=organization,
        stripe_invoice=invoice,
    )

    # Ensure subscription is active
    if organization.subscription_status == SubscriptionStatus.PAST_DUE:
        subscription_update_status(
            organization=organization,
            status=SubscriptionStatus.ACTIVE,
        )

    logger.info(f"Processed paid invoice for organization {organization.id}")


def handle_payment_failed(invoice: dict) -> None:
    """
    Handle invoice.payment_failed event.

    Triggered when a payment attempt fails.
    """
    logger.info(f"Processing invoice.payment_failed: {invoice['id']}")

    customer_id = invoice.get("customer")
    if not customer_id:
        logger.error("No customer ID in invoice")
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        logger.warning(f"No organization found for customer {customer_id}")
        return

    # Update subscription status to past_due
    subscription_update_status(
        organization=organization,
        status=SubscriptionStatus.PAST_DUE,
    )

    # Create/update invoice record
    invoice_create_or_update(
        organization=organization,
        stripe_invoice=invoice,
    )

    logger.warning(f"Payment failed for organization {organization.id}")

    # Send payment failed notification email
    from apps.core.emails import send_payment_failed_email

    send_payment_failed_email.delay(str(organization.id))


def handle_invoice_created(invoice: dict) -> None:
    """
    Handle invoice.created event.

    Triggered when a new invoice is created.
    """
    logger.info(f"Processing invoice.created: {invoice['id']}")

    customer_id = invoice.get("customer")
    if not customer_id:
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        return

    invoice_create_or_update(
        organization=organization,
        stripe_invoice=invoice,
    )


def handle_invoice_updated(invoice: dict) -> None:
    """
    Handle invoice.updated event.

    Triggered when an invoice is updated.
    """
    logger.info(f"Processing invoice.updated: {invoice['id']}")

    customer_id = invoice.get("customer")
    if not customer_id:
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        return

    invoice_create_or_update(
        organization=organization,
        stripe_invoice=invoice,
    )


def handle_subscription_created(subscription: dict) -> None:
    """
    Handle customer.subscription.created event.

    Triggered when a new subscription is created.
    """
    logger.info(f"Processing customer.subscription.created: {subscription['id']}")

    customer_id = subscription.get("customer")
    if not customer_id:
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        logger.warning(f"No organization found for customer {customer_id}")
        return

    # Update subscription ID if not set
    if not organization.stripe_subscription_id:
        organization.stripe_subscription_id = subscription["id"]
        organization.save(update_fields=["stripe_subscription_id"])

    # Determine status
    status_map = {
        "trialing": SubscriptionStatus.TRIALING,
        "active": SubscriptionStatus.ACTIVE,
        "past_due": SubscriptionStatus.PAST_DUE,
        "canceled": SubscriptionStatus.CANCELED,
        "unpaid": SubscriptionStatus.UNPAID,
    }
    new_status = status_map.get(subscription["status"], SubscriptionStatus.ACTIVE)

    if organization.subscription_status != new_status:
        subscription_update_status(
            organization=organization,
            status=new_status,
        )


def handle_subscription_updated(subscription: dict) -> None:
    """
    Handle customer.subscription.updated event.

    Triggered when a subscription is updated (plan change, status change, etc.).
    """
    logger.info(f"Processing customer.subscription.updated: {subscription['id']}")

    customer_id = subscription.get("customer")
    if not customer_id:
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        logger.warning(f"No organization found for customer {customer_id}")
        return

    # Update status
    status_map = {
        "trialing": SubscriptionStatus.TRIALING,
        "active": SubscriptionStatus.ACTIVE,
        "past_due": SubscriptionStatus.PAST_DUE,
        "canceled": SubscriptionStatus.CANCELED,
        "unpaid": SubscriptionStatus.UNPAID,
    }
    new_status = status_map.get(subscription["status"], organization.subscription_status)

    # Check for cancellation at period end
    if subscription.get("cancel_at_period_end"):
        new_status = SubscriptionStatus.CANCELED

    # Check if plan changed
    items = subscription.get("items", {}).get("data", [])
    if items:
        price_id = items[0].get("price", {}).get("id")
        if price_id:
            # Find plan by price ID
            plan = (
                SubscriptionPlan.objects.filter(stripe_price_monthly=price_id).first()
                or SubscriptionPlan.objects.filter(stripe_price_yearly=price_id).first()
            )

            if plan and plan.code != organization.subscription_plan:
                subscription_upgrade(
                    organization=organization,
                    new_plan=plan,
                )

    if new_status != organization.subscription_status:
        subscription_update_status(
            organization=organization,
            status=new_status,
        )


def handle_subscription_deleted(subscription: dict) -> None:
    """
    Handle customer.subscription.deleted event.

    Triggered when a subscription is canceled/deleted.
    """
    logger.info(f"Processing customer.subscription.deleted: {subscription['id']}")

    customer_id = subscription.get("customer")
    if not customer_id:
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        logger.warning(f"No organization found for customer {customer_id}")
        return

    # Update status to canceled
    organization.subscription_status = SubscriptionStatus.CANCELED
    organization.stripe_subscription_id = ""
    organization.save(
        update_fields=[
            "subscription_status",
            "stripe_subscription_id",
            "updated_at",
        ]
    )

    logger.info(f"Subscription deleted for organization {organization.id}")

    # Send subscription canceled notification
    from apps.core.emails import send_subscription_canceled_email

    send_subscription_canceled_email.delay(str(organization.id))


def handle_trial_will_end(subscription: dict) -> None:
    """
    Handle customer.subscription.trial_will_end event.

    Triggered 3 days before a trial ends.
    """
    logger.info(f"Processing customer.subscription.trial_will_end: {subscription['id']}")

    customer_id = subscription.get("customer")
    if not customer_id:
        return

    try:
        organization = Organization.objects.get(stripe_customer_id=customer_id)
    except Organization.DoesNotExist:
        return

    logger.info(f"Trial ending soon for organization {organization.id}")

    # Send trial ending notification
    from apps.core.emails import send_trial_ending_email

    send_trial_ending_email.delay(str(organization.id))
