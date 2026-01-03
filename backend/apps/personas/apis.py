"""
Persona API views for PostHub.

ViewSets are THIN - only routing and validation.
Business logic is in services.py.
"""

from django.shortcuts import get_object_or_404

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.ai_gateway.models import AIJob, JobType
from apps.ai_gateway.tasks import generate_personas_task
from apps.companies.models import Company
from apps.users.models import UserRole

from .selectors import (
    get_active_personas_for_company,
    get_draft_personas_for_company,
    get_persona_by_id,
    get_personas_for_company,
)
from .serializers import (
    GeneratePersonasSerializer,
    PersonaCreateSerializer,
    PersonaListSerializer,
    PersonaSelectSerializer,
    PersonaSerializer,
    PersonaUpdateSerializer,
)
from .services import (
    persona_activate,
    persona_archive,
    persona_create,
    persona_delete,
    persona_deselect,
    persona_select,
    persona_update,
)


class PersonaViewSet(viewsets.ViewSet):
    """
    ViewSet for managing personas.

    Personas belong to a COMPANY, not Organization.
    Always filter by company for tenant isolation.
    """

    permission_classes = [IsAuthenticated]

    def _get_company(self, request) -> Company:
        """Get company from query param, with access check."""
        company_id = request.query_params.get("companyId")
        if not company_id:
            return None

        user = request.user

        # Supervisor can only access their own companies
        if user.role == UserRole.SUPERVISOR:
            return get_object_or_404(Company, id=company_id, organization=user.organization)

        # Marketer can access assigned supervisors' companies
        elif user.role == UserRole.MARKETER:
            org_ids = user.assigned_supervisors.values_list("organization_id", flat=True)
            return get_object_or_404(Company, id=company_id, organization_id__in=org_ids)

        # Manager/Admin can access all
        elif user.role in [UserRole.MANAGER, UserRole.ADMIN]:
            return get_object_or_404(Company, id=company_id)

        return None

    def list(self, request):
        """List personas for a company."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        active_only = request.query_params.get("activeOnly", "").lower() == "true"
        selected_only = request.query_params.get("selectedOnly", "").lower() == "true"

        personas = get_personas_for_company(
            company=company,
            active_only=active_only,
            selected_only=selected_only,
        )

        serializer = PersonaListSerializer(personas, many=True)
        return Response({"status": "success", "data": serializer.data, "meta": {"count": personas.count()}})

    def retrieve(self, request, pk=None):
        """Get a specific persona."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        persona = get_persona_by_id(persona_id=pk, company=company)
        serializer = PersonaSerializer(persona)
        return Response({"status": "success", "data": serializer.data})

    def create(self, request):
        """Create a new persona."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = PersonaCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        persona = persona_create(company=company, **serializer.validated_data)

        return Response({"status": "success", "data": PersonaSerializer(persona).data}, status=status.HTTP_201_CREATED)

    def update(self, request, pk=None):
        """Update a persona."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        persona = get_persona_by_id(persona_id=pk, company=company)
        serializer = PersonaUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        persona = persona_update(persona=persona, **serializer.validated_data)

        return Response({"status": "success", "data": PersonaSerializer(persona).data})

    def partial_update(self, request, pk=None):
        """Partial update a persona."""
        return self.update(request, pk)

    def destroy(self, request, pk=None):
        """Delete a persona."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        persona = get_persona_by_id(persona_id=pk, company=company)
        persona_delete(persona=persona)

        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=True, methods=["post"])
    def activate(self, request, pk=None):
        """Activate a persona."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        persona = get_persona_by_id(persona_id=pk, company=company)
        persona = persona_activate(persona=persona)

        return Response({"status": "success", "data": PersonaSerializer(persona).data})

    @action(detail=True, methods=["post"])
    def archive(self, request, pk=None):
        """Archive a persona."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        persona = get_persona_by_id(persona_id=pk, company=company)
        persona = persona_archive(persona=persona)

        return Response({"status": "success", "data": PersonaSerializer(persona).data})

    @action(detail=True, methods=["post"])
    def select(self, request, pk=None):
        """Select a persona for content generation."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        persona = get_persona_by_id(persona_id=pk, company=company)
        persona = persona_select(persona=persona)

        return Response({"status": "success", "data": PersonaSerializer(persona).data})

    @action(detail=True, methods=["post"])
    def deselect(self, request, pk=None):
        """Deselect a persona."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        persona = get_persona_by_id(persona_id=pk, company=company)
        persona = persona_deselect(persona=persona)

        return Response({"status": "success", "data": PersonaSerializer(persona).data})

    @action(detail=False, methods=["post"], url_path="bulk-select")
    def bulk_select(self, request):
        """Bulk select personas."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = PersonaSelectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        selected = []
        for persona_id in serializer.validated_data["personaIds"]:
            try:
                persona = get_persona_by_id(persona_id=persona_id, company=company)
                persona = persona_select(persona=persona)
                selected.append(persona)
            except Exception:
                continue

        return Response(
            {
                "status": "success",
                "data": PersonaListSerializer(selected, many=True).data,
                "meta": {"selectedCount": len(selected)},
            }
        )

    @action(detail=False, methods=["get"])
    def active(self, request):
        """Get active and selected personas for content generation."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        personas = get_active_personas_for_company(company=company)
        serializer = PersonaListSerializer(personas, many=True)

        return Response({"status": "success", "data": serializer.data})

    @action(detail=False, methods=["get"])
    def drafts(self, request):
        """Get draft personas awaiting selection."""
        company = self._get_company(request)
        if not company:
            return Response(
                {"status": "error", "code": "MISSING_COMPANY", "message": "companyId query parameter required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        personas = get_draft_personas_for_company(company=company)
        serializer = PersonaListSerializer(personas, many=True)

        return Response({"status": "success", "data": serializer.data})

    @action(detail=False, methods=["post"])
    def generate(self, request):
        """
        Generate personas for a company using AI.
        Returns a job ID for status polling.
        """
        serializer = GeneratePersonasSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        company_id = serializer.validated_data["companyId"]
        count = serializer.validated_data.get("count", 6)

        # Get company with access check
        user = request.user
        if user.role == UserRole.SUPERVISOR:
            company = get_object_or_404(Company, id=company_id, organization=user.organization)
        elif user.role == UserRole.MARKETER:
            org_ids = user.assigned_supervisors.values_list("organization_id", flat=True)
            company = get_object_or_404(Company, id=company_id, organization_id__in=org_ids)
        elif user.role in [UserRole.MANAGER, UserRole.ADMIN]:
            company = get_object_or_404(Company, id=company_id)
        else:
            return Response(
                {"status": "error", "code": "FORBIDDEN", "message": "Access denied"},
                status=status.HTTP_403_FORBIDDEN,
            )

        # Check if DNA exists
        if not hasattr(company, "dna") or not company.dna:
            return Response(
                {"status": "error", "code": "PREREQUISITE_MISSING", "message": "Company DNA must be set first"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Create AI job
        job = AIJob.objects.create(
            company=company,
            created_by=request.user,
            job_type=JobType.GENERATE_PERSONAS,
            input_data={"count": count},
        )

        # Start the task
        generate_personas_task.delay(str(job.id))

        return Response(
            {
                "status": "success",
                "data": {
                    "id": str(job.id),
                    "status": job.status,
                    "progress": job.progress,
                    "createdAt": job.created_at.isoformat(),
                    "updatedAt": job.updated_at.isoformat(),
                },
            },
            status=status.HTTP_202_ACCEPTED,
        )

    @action(detail=False, methods=["get"], url_path="generate/(?P<job_id>[^/.]+)/status")
    def generation_status(self, request, job_id=None):
        """Get status of a persona generation job."""
        user = request.user
        organization = getattr(user, "organization", None)

        try:
            job = AIJob.objects.select_related("company").get(id=job_id)

            # Check access
            if organization and job.company.organization_id != organization.id:
                return Response(
                    {"status": "error", "code": "NOT_FOUND", "message": "Job not found"},
                    status=status.HTTP_404_NOT_FOUND,
                )

        except AIJob.DoesNotExist:
            return Response(
                {"status": "error", "code": "NOT_FOUND", "message": "Job not found"},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(
            {
                "status": "success",
                "data": {
                    "id": str(job.id),
                    "status": job.status,
                    "progress": job.progress,
                    "result": job.output_data if job.status == "completed" else None,
                    "error": job.error_message if job.status == "failed" else None,
                    "createdAt": job.created_at.isoformat(),
                    "updatedAt": job.updated_at.isoformat(),
                },
            }
        )
