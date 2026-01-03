"""
Company API views for PostHub.

Views should be THIN - only routing and validation.
Business logic belongs in services.py.
"""

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from drf_spectacular.utils import OpenApiResponse, extend_schema

from apps.core.permissions import CanAccessCompany, IsAdmin

from .selectors import (
    get_all_companies_admin_only,
    get_companies_for_manager,
    get_companies_for_marketer,
    get_companies_for_organization,
    get_company_by_id,
)
from .serializers import (
    CompanyCreateSerializer,
    CompanyDNASerializer,
    CompanyDNAUpdateSerializer,
    CompanyListSerializer,
    CompanySerializer,
    CompanyUpdateSerializer,
    OnboardingStepSerializer,
)
from .services import (
    company_advance_onboarding,
    company_create,
    company_delete,
    company_dna_update,
    company_update,
    get_company_details_perplexity,
    search_companies_perplexity,
)


class MyCompaniesView(APIView):
    """
    List companies for current user.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Companies"],
        responses={200: CompanyListSerializer(many=True)},
        summary="List my companies",
    )
    def get(self, request):
        user = request.user

        if user.is_admin():
            companies = get_all_companies_admin_only()
        elif user.is_manager():
            companies = get_companies_for_manager(manager=user)
        elif user.is_marketer():
            companies = get_companies_for_marketer(marketer=user)
        else:  # Supervisor
            if not user.organization:
                return Response([])
            companies = get_companies_for_organization(organization=user.organization)

        return Response(CompanyListSerializer(companies, many=True).data)

    @extend_schema(
        tags=["Companies"],
        request=CompanyCreateSerializer,
        responses={
            201: CompanySerializer,
            400: OpenApiResponse(description="Validation error"),
            403: OpenApiResponse(description="Company limit reached"),
        },
        summary="Create new company",
    )
    def post(self, request):
        if not request.user.is_supervisor():
            return Response({"message": "Only supervisors can create companies"}, status=status.HTTP_403_FORBIDDEN)

        if not request.user.organization:
            return Response({"message": "No organization found"}, status=status.HTTP_400_BAD_REQUEST)

        serializer = CompanyCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        company = company_create(organization=request.user.organization, **serializer.validated_data)

        return Response({"status": "success", "data": CompanySerializer(company).data}, status=status.HTTP_201_CREATED)


class CompanyDetailView(APIView):
    """
    Get, update, or delete a specific company.
    """

    permission_classes = [IsAuthenticated, CanAccessCompany]

    def get_object(self, company_id):
        company = get_company_by_id(company_id=str(company_id))
        if company:
            self.check_object_permissions(self.request, company)
        return company

    @extend_schema(
        tags=["Companies"],
        responses={
            200: CompanySerializer,
            404: OpenApiResponse(description="Company not found"),
        },
        summary="Get company details",
    )
    def get(self, request, company_id):
        company = self.get_object(company_id)
        if not company:
            return Response({"message": "Company not found"}, status=status.HTTP_404_NOT_FOUND)
        return Response({"status": "success", "data": CompanySerializer(company).data})

    @extend_schema(
        tags=["Companies"],
        request=CompanyUpdateSerializer,
        responses={200: CompanySerializer},
        summary="Update company",
    )
    def patch(self, request, company_id):
        company = self.get_object(company_id)
        if not company:
            return Response({"message": "Company not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = CompanyUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        company = company_update(company=company, **serializer.validated_data)

        return Response({"status": "success", "data": CompanySerializer(company).data})

    @extend_schema(
        tags=["Companies"],
        responses={204: None},
        summary="Delete company",
    )
    def delete(self, request, company_id):
        company = self.get_object(company_id)
        if not company:
            return Response({"message": "Company not found"}, status=status.HTTP_404_NOT_FOUND)

        # Only organization owner can delete
        if company.organization.owner_id != request.user.id:
            return Response(
                {"message": "Only the organization owner can delete companies"}, status=status.HTTP_403_FORBIDDEN
            )

        company_delete(company=company)
        return Response(status=status.HTTP_204_NO_CONTENT)


class CompanyDNAView(APIView):
    """
    Get or update company DNA.
    """

    permission_classes = [IsAuthenticated, CanAccessCompany]

    def get_company(self, company_id):
        company = get_company_by_id(company_id=str(company_id))
        if company:
            self.check_object_permissions(self.request, company)
        return company

    @extend_schema(
        tags=["Companies"],
        responses={
            200: CompanyDNASerializer,
            404: OpenApiResponse(description="Company not found"),
        },
        summary="Get company DNA",
    )
    def get(self, request, company_id):
        company = self.get_company(company_id)
        if not company:
            return Response({"message": "Company not found"}, status=status.HTTP_404_NOT_FOUND)

        if not hasattr(company, "dna") or not company.dna:
            return Response({"message": "Company DNA not found"}, status=status.HTTP_404_NOT_FOUND)

        return Response({"status": "success", "data": CompanyDNASerializer(company.dna).data})

    @extend_schema(
        tags=["Companies"],
        request=CompanyDNAUpdateSerializer,
        responses={200: CompanyDNASerializer},
        summary="Update company DNA",
    )
    def patch(self, request, company_id):
        company = self.get_company(company_id)
        if not company:
            return Response({"message": "Company not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = CompanyDNAUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        dna = company_dna_update(company=company, **serializer.validated_data)

        return Response({"status": "success", "data": CompanyDNASerializer(dna).data})


class CompanyOnboardingView(APIView):
    """
    Advance company onboarding step.
    """

    permission_classes = [IsAuthenticated, CanAccessCompany]

    def get_company(self, company_id):
        company = get_company_by_id(company_id=str(company_id))
        if company:
            self.check_object_permissions(self.request, company)
        return company

    @extend_schema(
        tags=["Companies"],
        request=OnboardingStepSerializer,
        responses={200: CompanySerializer},
        summary="Advance onboarding step",
    )
    def post(self, request, company_id):
        company = self.get_company(company_id)
        if not company:
            return Response({"message": "Company not found"}, status=status.HTTP_404_NOT_FOUND)

        serializer = OnboardingStepSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        company = company_advance_onboarding(company=company, step=serializer.validated_data["step"])

        return Response({"status": "success", "data": CompanySerializer(company).data})


class AdminCompanyListView(APIView):
    """
    List all companies.
    Admin only.
    """

    permission_classes = [IsAdmin]

    @extend_schema(
        tags=["Companies"],
        responses={200: CompanyListSerializer(many=True)},
        summary="List all companies (admin)",
    )
    def get(self, request):
        companies = get_all_companies_admin_only()
        return Response(CompanyListSerializer(companies, many=True).data)


class CompanySearchView(APIView):
    """
    Search for companies using Perplexity AI.
    Used during onboarding for real-time company search.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Companies"],
        summary="Search companies (Perplexity AI)",
        description="Search for companies by name using Perplexity AI web search.",
    )
    def get(self, request):
        query = request.query_params.get("q", "").strip()
        if len(query) < 2:
            return Response({"status": "success", "data": []})

        results = search_companies_perplexity(query)
        return Response({"status": "success", "data": results})


class CompanyScrapeView(APIView):
    """
    Get detailed company info using Perplexity AI.
    Used to fetch website, phone etc. after user selects a company.
    """

    permission_classes = [IsAuthenticated]

    @extend_schema(
        tags=["Companies"],
        summary="Get company details from Perplexity AI",
        description="Fetch detailed company info including website and phone.",
    )
    def post(self, request):
        company_name = request.data.get("name") or request.data.get("companyName")
        website = request.data.get("website", "")

        if not company_name:
            return Response(
                {"error": "name is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        details = get_company_details_perplexity(company_name, website)
        if not details:
            return Response(
                {"status": "error", "message": "Failed to fetch company details"},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response({"status": "success", "data": details})
