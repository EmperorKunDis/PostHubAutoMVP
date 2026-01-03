"""
Billing API endpoints for PostHub.

API endpoints for:
- Subscription management
- Plan listing
- Checkout flow
- Invoice history
"""

import logging

from django.conf import settings

from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.core.exceptions import PaymentRequired, ValidationError
from apps.core.permissions import IsSupervisorOrAbove

from .models import AddOn, Invoice, SubscriptionPlan
from .serializers import (
    AddCompanyAddonSerializer,
    AddOnSerializer,
    CreateCheckoutSerializer,
    InvoiceSerializer,
    OrganizationAddOnSerializer,
    SubscriptionInfoSerializer,
    SubscriptionPlanSerializer,
)
from .services import StripeService, addon_purchase, ensure_stripe_customer, get_addon_by_code, get_plan_by_code

logger = logging.getLogger(__name__)


class BillingViewSet(viewsets.ViewSet):
    """
    ViewSet for billing operations.

    Endpoints:
    - GET /billing/subscription/ - Current subscription info
    - GET /billing/plans/ - List available plans
    - GET /billing/addons/ - List available add-ons
    - POST /billing/create-checkout/ - Create checkout session
    - POST /billing/portal/ - Create customer portal session
    - POST /billing/add-company-addon/ - Add extra company add-on
    - GET /billing/invoices/ - Invoice history
    """

    permission_classes = [IsAuthenticated, IsSupervisorOrAbove]

    @action(detail=False, methods=["get"])
    def subscription(self, request):
        """
        Get current subscription information.

        Returns subscription status, plan, limits, and usage.
        """
        user = request.user

        # Supervisor must have organization
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization

        data = {
            "plan": org.subscription_plan,
            "status": org.subscription_status,
            "maxCompanies": org.total_company_limit,
            "companiesUsed": org.companies_count,
            "trialEndsAt": org.trial_ends_at,
            "canAddCompany": org.can_add_company(),
            "postsThisMonth": org.posts_this_month,
            "maxPostsPerMonth": org.max_posts_per_month,
            "hasImageGeneration": org.has_image_generation,
            "hasVideoGeneration": org.has_video_generation,
        }

        serializer = SubscriptionInfoSerializer(data)
        return Response(
            {
                "status": "success",
                "data": serializer.data,
            }
        )

    @action(detail=False, methods=["get"])
    def plans(self, request):
        """
        List all available subscription plans.

        Returns plans with pricing and feature info.
        """
        plans = SubscriptionPlan.objects.filter(is_active=True).order_by("sort_order")
        serializer = SubscriptionPlanSerializer(plans, many=True)

        return Response(
            {
                "status": "success",
                "data": serializer.data,
            }
        )

    @action(detail=False, methods=["get"])
    def addons(self, request):
        """
        List all available add-ons.

        Returns add-ons with pricing and benefits.
        """
        addons = AddOn.objects.filter(is_active=True)
        serializer = AddOnSerializer(addons, many=True)

        return Response(
            {
                "status": "success",
                "data": serializer.data,
            }
        )

    @action(detail=False, methods=["get"], url_path="my-addons")
    def my_addons(self, request):
        """
        Get organization's active add-ons.
        """
        user = request.user
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization
        org_addons = org.purchased_addons.filter(is_active=True)
        serializer = OrganizationAddOnSerializer(org_addons, many=True)

        return Response(
            {
                "status": "success",
                "data": serializer.data,
            }
        )

    @action(detail=False, methods=["post"], url_path="create-checkout")
    def create_checkout(self, request):
        """
        Create a Stripe Checkout Session.

        Request body:
        {
            "plan": "pro",
            "billingCycle": "monthly" | "yearly"
        }

        Returns checkout URL.
        """
        serializer = CreateCheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        plan_code = serializer.validated_data["plan"]
        billing_cycle = serializer.validated_data["billingCycle"]

        user = request.user
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization

        # Get plan
        plan = get_plan_by_code(code=plan_code)
        if not plan:
            raise ValidationError(f"Plan '{plan_code}' not found")

        # Ensure Stripe customer exists
        ensure_stripe_customer(organization=org, user=user)

        # Create checkout session
        try:
            checkout_url = StripeService.create_checkout_session(
                organization=org,
                plan=plan,
                billing_cycle=billing_cycle,
                success_url=f"{settings.FRONTEND_URL}/billing/success?session_id={{CHECKOUT_SESSION_ID}}",
                cancel_url=f"{settings.FRONTEND_URL}/billing/cancel",
            )
        except ValueError as e:
            raise ValidationError(str(e))
        except Exception as e:
            logger.exception(f"Error creating checkout session: {e}")
            raise ValidationError("Failed to create checkout session")

        return Response(
            {
                "status": "success",
                "data": {"checkoutUrl": checkout_url},
            }
        )

    @action(detail=False, methods=["post"])
    def portal(self, request):
        """
        Create a Stripe Customer Portal session.

        Returns portal URL for self-service subscription management.
        """
        user = request.user
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization

        if not org.stripe_customer_id:
            raise ValidationError("No billing account found. Please subscribe first.")

        return_url = request.data.get("returnUrl", f"{settings.FRONTEND_URL}/settings/billing")

        try:
            portal_url = StripeService.create_portal_session(
                organization=org,
                return_url=return_url,
            )
        except Exception as e:
            logger.exception(f"Error creating portal session: {e}")
            raise ValidationError("Failed to create portal session")

        return Response(
            {
                "status": "success",
                "data": {"portalUrl": portal_url},
            }
        )

    @action(detail=False, methods=["post"], url_path="add-company-addon")
    def add_company_addon(self, request):
        """
        Purchase an extra company add-on.

        Request body:
        {
            "quantity": 1
        }

        Adds extra company slots to the organization.
        """
        serializer = AddCompanyAddonSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        quantity = serializer.validated_data["quantity"]

        user = request.user
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization

        # Check subscription is active
        if org.subscription_status not in ["active", "trialing"]:
            raise PaymentRequired("Active subscription required to purchase add-ons")

        if not org.stripe_subscription_id:
            raise PaymentRequired("Active subscription required to purchase add-ons")

        # Get extra_company add-on
        addon = get_addon_by_code(code="extra_company")
        if not addon:
            raise ValidationError("Extra company add-on not available")

        try:
            addon_purchase(
                organization=org,
                addon=addon,
                quantity=quantity,
            )
        except ValueError as e:
            raise ValidationError(str(e))
        except Exception as e:
            logger.exception(f"Error purchasing add-on: {e}")
            raise ValidationError("Failed to purchase add-on")

        # Refresh org from DB
        org.refresh_from_db()

        return Response(
            {
                "status": "success",
                "data": {
                    "maxCompanies": org.total_company_limit,
                    "canAddCompany": org.can_add_company(),
                },
            }
        )

    @action(detail=False, methods=["get"])
    def invoices(self, request):
        """
        Get invoice history.

        Returns paginated list of invoices.
        """
        user = request.user
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization
        invoices = Invoice.objects.filter(organization=org).order_by("-invoice_date")

        # Simple pagination
        page = int(request.query_params.get("page", 1))
        page_size = int(request.query_params.get("pageSize", 20))
        start = (page - 1) * page_size
        end = start + page_size

        total = invoices.count()
        invoices_page = invoices[start:end]

        serializer = InvoiceSerializer(invoices_page, many=True)

        return Response(
            {
                "status": "success",
                "data": serializer.data,
                "meta": {
                    "page": page,
                    "pageSize": page_size,
                    "total": total,
                },
            }
        )

    @action(detail=False, methods=["post"], url_path="cancel-subscription")
    def cancel_subscription(self, request):
        """
        Cancel the subscription at period end.

        Schedules cancellation at the end of the current billing period.
        """
        user = request.user
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization

        if not org.stripe_subscription_id:
            raise ValidationError("No active subscription to cancel")

        try:
            StripeService.cancel_subscription(
                organization=org,
                at_period_end=True,
            )
        except Exception as e:
            logger.exception(f"Error canceling subscription: {e}")
            raise ValidationError("Failed to cancel subscription")

        return Response(
            {
                "status": "success",
                "data": {
                    "message": "Subscription will be canceled at period end",
                },
            }
        )

    @action(detail=False, methods=["post"], url_path="reactivate-subscription")
    def reactivate_subscription(self, request):
        """
        Reactivate a subscription scheduled for cancellation.
        """
        user = request.user
        if not hasattr(user, "organization") or not user.organization:
            raise ValidationError("No organization found for user")

        org = user.organization

        if not org.stripe_subscription_id:
            raise ValidationError("No subscription to reactivate")

        try:
            StripeService.reactivate_subscription(organization=org)
        except Exception as e:
            logger.exception(f"Error reactivating subscription: {e}")
            raise ValidationError("Failed to reactivate subscription")

        return Response(
            {
                "status": "success",
                "data": {
                    "message": "Subscription reactivated",
                },
            }
        )
