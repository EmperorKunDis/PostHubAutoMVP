"""
Billing URL configuration for PostHub.

Endpoints:
- /api/v1/billing/subscription/ - Current subscription info
- /api/v1/billing/plans/ - List plans
- /api/v1/billing/addons/ - List add-ons
- /api/v1/billing/create-checkout/ - Create checkout session
- /api/v1/billing/portal/ - Customer portal
- /api/v1/billing/invoices/ - Invoice history
- /api/v1/billing/webhook/ - Stripe webhook endpoint
"""

from django.urls import path

from rest_framework.routers import DefaultRouter

from .apis import BillingViewSet
from .webhooks import stripe_webhook

router = DefaultRouter()
router.register("", BillingViewSet, basename="billing")

urlpatterns = [
    # Webhook endpoint (must be before router URLs to prevent conflict)
    path("webhook/", stripe_webhook, name="stripe-webhook"),
] + router.urls
