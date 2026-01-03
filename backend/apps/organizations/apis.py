"""
Organization API views for PostHub.

Views should be THIN - only routing and validation.
Business logic belongs in services.py.
"""

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from drf_spectacular.utils import OpenApiResponse, extend_schema

from apps.core.permissions import IsAdmin

from .models import PLAN_LIMITS
from .selectors import get_all_organizations, get_organization_by_id, get_organization_stats
from .serializers import (
    OrganizationListSerializer,
    OrganizationSerializer,
    OrganizationUpdateSerializer,
    PlanLimitsSerializer,
    SubscriptionInfoSerializer,
)
from .services import organization_update


class MyOrganizationView(APIView):
    """
    Get or update current user's organization.
    Supervisor only.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Organizations"],
        responses={
            200: OrganizationSerializer,
            404: OpenApiResponse(description="Organization not found"),
        },
        summary="Get my organization",
    )
    def get(self, request):
        organization = request.user.organization
        if not organization:
            return Response({"message": "No organization found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(OrganizationSerializer(organization).data)

    @extend_schema(
        tags=["Organizations"],
        request=OrganizationUpdateSerializer,
        responses={200: OrganizationSerializer},
        summary="Update my organization",
    )
    def patch(self, request):
        organization = request.user.organization
        if not organization:
            return Response({"message": "No organization found"}, status=status.HTTP_404_NOT_FOUND)

        # Check ownership
        if organization.owner_id != request.user.id:
            return Response({"message": "Only the owner can update the organization"}, status=status.HTTP_403_FORBIDDEN)

        serializer = OrganizationUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        organization = organization_update(organization=organization, **serializer.validated_data)

        return Response(OrganizationSerializer(organization).data)


class OrganizationDetailView(APIView):
    """
    Get organization details.
    Admin only.
    """

    permission_classes = [IsAdmin]

    @extend_schema(
        tags=["Organizations"],
        responses={
            200: OrganizationSerializer,
            404: OpenApiResponse(description="Organization not found"),
        },
        summary="Get organization by ID",
    )
    def get(self, request, organization_id):
        organization = get_organization_by_id(organization_id=str(organization_id))
        if not organization:
            return Response({"message": "Organization not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(OrganizationSerializer(organization).data)


class OrganizationListView(APIView):
    """
    List all organizations.
    Admin only.
    """

    permission_classes = [IsAdmin]

    @extend_schema(
        tags=["Organizations"],
        responses={200: OrganizationListSerializer(many=True)},
        summary="List all organizations",
    )
    def get(self, request):
        organizations = get_all_organizations()
        return Response(OrganizationListSerializer(organizations, many=True).data)


class OrganizationStatsView(APIView):
    """
    Get organization statistics.
    Admin only.
    """

    permission_classes = [IsAdmin]

    @extend_schema(
        tags=["Organizations"],
        responses={200: dict},
        summary="Get organization statistics",
    )
    def get(self, request):
        stats = get_organization_stats()
        return Response(stats)


class MySubscriptionView(APIView):
    """
    Get current user's subscription information.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Organizations"],
        responses={200: SubscriptionInfoSerializer},
        summary="Get my subscription info",
    )
    def get(self, request):
        organization = request.user.organization
        if not organization:
            return Response({"message": "No organization found"}, status=status.HTTP_404_NOT_FOUND)
        return Response(SubscriptionInfoSerializer(organization).data)


class PlanListView(APIView):
    """
    List all available subscription plans.
    Public endpoint.
    """

    permission_classes = []

    @extend_schema(
        tags=["Organizations"],
        responses={200: PlanLimitsSerializer(many=True)},
        summary="List available plans",
    )
    def get(self, request):
        plans = []
        for plan_key, limits in PLAN_LIMITS.items():
            plans.append({"plan": plan_key, **limits})
        return Response(PlanLimitsSerializer(plans, many=True).data)
