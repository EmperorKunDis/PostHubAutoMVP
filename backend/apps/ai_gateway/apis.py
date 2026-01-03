"""
API views for AI Gateway.

All AI generation endpoints return 202 Accepted with a job ID.
Use the job status endpoint to poll for completion.

CRITICAL: Views are THIN - they only handle routing and validation.
All business logic is in services.py, executed via Celery tasks.
"""

import json
import logging
import time

from django.http import StreamingHttpResponse
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.ai_gateway.models import AIJob, JobType
from apps.ai_gateway.selectors import get_job_by_id, get_job_stats_for_company, get_jobs_for_company
from apps.ai_gateway.serializers import (
    AIJobListSerializer,
    AIJobSerializer,
    GenerateBlogPostInputSerializer,
    GeneratePersonasInputSerializer,
    GenerateSocialPostsInputSerializer,
    GenerateTopicsInputSerializer,
    ScrapeDNAInputSerializer,
)
from apps.ai_gateway.tasks import (
    cancel_job_task,
    generate_blogpost_task,
    generate_personas_task,
    generate_social_posts_task,
    generate_topics_task,
    scrape_company_dna_task,
)
from apps.companies.models import Company
from apps.core.permissions import CanAccessCompany

logger = logging.getLogger(__name__)


def _get_company_with_permission_check(company_id: str, request) -> Company:
    """
    Get company and verify user has access permission.

    Uses CanAccessCompany permission class for consistent role-based access control:
    - Admin: All companies
    - Manager: Companies of assigned marketers' supervisors
    - Marketer: Companies of assigned supervisors
    - Supervisor: Own companies only
    """
    company = get_object_or_404(Company, id=company_id)

    # Check permission using CanAccessCompany
    permission = CanAccessCompany()
    if not permission.has_object_permission(request, None, company):
        from django.http import Http404

        raise Http404("Company not found")

    return company


def _create_job_response(job: AIJob, message: str = "Job created"):
    """Create standard job creation response."""
    return Response(
        {
            "status": "success",
            "data": {
                "jobId": str(job.id),
                "status": job.status,
            },
            "message": message,
        },
        status=status.HTTP_202_ACCEPTED,
    )


# =============================================================================
# JOB GENERATION ENDPOINTS
# =============================================================================


class GenerateCompanyDNAView(APIView):
    """
    POST /api/v1/ai/companies/{company_id}/scrape-dna/

    Start a company DNA scraping job.
    Returns 202 with job ID for status polling.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, company_id):
        company = _get_company_with_permission_check(company_id, request)

        serializer = ScrapeDNAInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        job = AIJob.objects.create(
            company=company,
            created_by=request.user,
            job_type=JobType.SCRAPE_DNA,
            input_data={
                "website": serializer.validated_data.get("website", company.website),
                "name": serializer.validated_data.get("name", company.name),
            },
        )

        scrape_company_dna_task.delay(str(job.id))

        return _create_job_response(job, "DNA scraping job started")


class GeneratePersonasView(APIView):
    """
    POST /api/v1/ai/companies/{company_id}/generate-personas/

    Start a persona generation job.
    Requires company DNA to exist.
    Returns 202 with job ID for status polling.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, company_id):
        company = _get_company_with_permission_check(company_id, request)

        # Check if DNA exists
        if not hasattr(company, "dna") or not company.dna:
            return Response(
                {
                    "status": "error",
                    "code": "PREREQUISITE_MISSING",
                    "message": "Company DNA must be scraped first",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = GeneratePersonasInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Check persona limit
        max_personas = company.organization.max_personas_per_company
        count = serializer.validated_data.get("count", 6)
        if count > max_personas:
            count = max_personas

        job = AIJob.objects.create(
            company=company,
            created_by=request.user,
            job_type=JobType.GENERATE_PERSONAS,
            input_data={
                "count": count,
            },
        )

        generate_personas_task.delay(str(job.id))

        return _create_job_response(job, "Persona generation job started")


class GenerateTopicsView(APIView):
    """
    POST /api/v1/ai/companies/{company_id}/generate-topics/

    Start a topic generation job for a persona.
    Returns 202 with job ID for status polling.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, company_id):
        company = _get_company_with_permission_check(company_id, request)

        serializer = GenerateTopicsInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        job = AIJob.objects.create(
            company=company,
            created_by=request.user,
            job_type=JobType.GENERATE_TOPICS,
            input_data={
                "persona_id": str(serializer.validated_data["persona_id"]),
                "month": serializer.validated_data["month"],
                "count": serializer.validated_data.get("count", 4),
            },
        )

        generate_topics_task.delay(str(job.id))

        return _create_job_response(job, "Topic generation job started")


class GenerateBlogPostView(APIView):
    """
    POST /api/v1/ai/companies/{company_id}/generate-blogpost/

    Start a blog post generation job from a topic.
    Returns 202 with job ID for status polling.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, company_id):
        company = _get_company_with_permission_check(company_id, request)

        serializer = GenerateBlogPostInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        # Build input data with required topic_id
        input_data = {
            "topic_id": str(serializer.validated_data["topic_id"]),
        }

        # Add optional template_id if provided
        template_id = serializer.validated_data.get("template_id")
        if template_id:
            input_data["template_id"] = str(template_id)

        job = AIJob.objects.create(
            company=company,
            created_by=request.user,
            job_type=JobType.GENERATE_BLOGPOST,
            input_data=input_data,
        )

        generate_blogpost_task.delay(str(job.id))

        return _create_job_response(job, "Blog post generation job started")


class GenerateSocialPostsView(APIView):
    """
    POST /api/v1/ai/companies/{company_id}/generate-social/

    Start a social posts generation job from a blog post.
    Returns 202 with job ID for status polling.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, company_id):
        company = _get_company_with_permission_check(company_id, request)

        serializer = GenerateSocialPostsInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        job = AIJob.objects.create(
            company=company,
            created_by=request.user,
            job_type=JobType.GENERATE_SOCIAL,
            input_data={
                "blog_post_id": str(serializer.validated_data["blog_post_id"]),
                "platforms": serializer.validated_data.get("platforms", ["facebook", "instagram", "linkedin"]),
            },
        )

        generate_social_posts_task.delay(str(job.id))

        return _create_job_response(job, "Social posts generation job started")


# =============================================================================
# JOB STATUS ENDPOINTS
# =============================================================================


class JobStatusView(APIView):
    """
    GET /api/v1/ai/jobs/{job_id}/

    Get status of an AI job.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, job_id):
        # Get job with tenant isolation
        organization = getattr(request.user, "organization", None)
        job = get_job_by_id(job_id=job_id, organization=organization)

        if not job:
            return Response(
                {
                    "status": "error",
                    "code": "NOT_FOUND",
                    "message": "Job not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = AIJobSerializer(job)

        return Response(
            {
                "status": "success",
                "data": serializer.data,
            }
        )


class JobCancelView(APIView):
    """
    POST /api/v1/ai/jobs/{job_id}/cancel/

    Cancel a pending or processing job.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, job_id):
        organization = getattr(request.user, "organization", None)
        job = get_job_by_id(job_id=job_id, organization=organization)

        if not job:
            return Response(
                {
                    "status": "error",
                    "code": "NOT_FOUND",
                    "message": "Job not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        if job.is_finished:
            return Response(
                {
                    "status": "error",
                    "code": "INVALID_STATE",
                    "message": "Job is already finished",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        cancel_job_task.delay(str(job.id))

        return Response(
            {
                "status": "success",
                "data": {"jobId": str(job.id)},
                "message": "Job cancellation requested",
            }
        )


class CompanyJobsListView(APIView):
    """
    GET /api/v1/ai/companies/{company_id}/jobs/

    List AI jobs for a company.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, company_id):
        company = _get_company_with_permission_check(company_id, request)

        # Get query params
        status_filter = request.query_params.get("status")
        job_type = request.query_params.get("jobType")
        limit = min(int(request.query_params.get("limit", 50)), 100)

        jobs = get_jobs_for_company(
            company=company,
            status=status_filter,
            job_type=job_type,
            limit=limit,
        )

        serializer = AIJobListSerializer(jobs, many=True)

        return Response(
            {
                "status": "success",
                "data": serializer.data,
                "meta": {
                    "count": len(serializer.data),
                    "limit": limit,
                },
            }
        )


class CompanyJobStatsView(APIView):
    """
    GET /api/v1/ai/companies/{company_id}/jobs/stats/

    Get job statistics for a company.
    """

    permission_classes = [IsAuthenticated]

    def get(self, request, company_id):
        company = _get_company_with_permission_check(company_id, request)
        stats = get_job_stats_for_company(company=company)

        return Response(
            {
                "status": "success",
                "data": stats,
            }
        )


# =============================================================================
# SSE ENDPOINTS
# =============================================================================

SSE_HEARTBEAT_INTERVAL = 15  # seconds
SSE_POLL_INTERVAL = 1  # seconds
SSE_MAX_DURATION = 300  # 5 minutes max connection


def _format_sse_event(event_type: str, data: dict) -> str:
    """Format data as SSE event."""
    json_data = json.dumps(data)
    return f"event: {event_type}\ndata: {json_data}\n\n"


def job_progress_sse_generator(job_id: str, organization):
    """
    Generator for SSE job progress stream.

    Yields SSE events:
    - progress: Job progress update (progress %, message)
    - completed: Job completed with output data
    - failed: Job failed with error message
    - heartbeat: Keep-alive ping

    Connection terminates when job is finished or timeout reached.
    """
    start_time = time.time()
    last_heartbeat = time.time()
    last_progress = -1

    while True:
        elapsed = time.time() - start_time

        # Check max duration
        if elapsed > SSE_MAX_DURATION:
            yield _format_sse_event("timeout", {"message": "Connection timed out after 5 minutes"})
            break

        # Fetch job status
        try:
            job = AIJob.objects.select_related("company").get(id=job_id)

            # Check tenant isolation
            if organization and job.company.organization_id != organization.id:
                yield _format_sse_event("error", {"code": "NOT_FOUND", "message": "Job not found"})
                break

        except AIJob.DoesNotExist:
            yield _format_sse_event("error", {"code": "NOT_FOUND", "message": "Job not found"})
            break

        # Check if job finished
        if job.status == "completed":
            yield _format_sse_event(
                "completed",
                {
                    "jobId": str(job.id),
                    "status": job.status,
                    "progress": 100,
                    "message": job.progress_message or "Completed",
                    "outputData": job.output_data,
                    "tokensUsed": job.tokens_used,
                    "durationSeconds": job.duration_seconds,
                },
            )
            break

        elif job.status == "failed":
            yield _format_sse_event(
                "failed",
                {
                    "jobId": str(job.id),
                    "status": job.status,
                    "errorMessage": job.error_message,
                    "errorDetails": job.error_details,
                    "retryCount": job.retry_count,
                    "canRetry": job.can_retry,
                },
            )
            break

        elif job.status == "cancelled":
            yield _format_sse_event(
                "cancelled",
                {
                    "jobId": str(job.id),
                    "status": job.status,
                    "message": "Job was cancelled",
                },
            )
            break

        # Send progress update if changed
        if job.progress != last_progress:
            last_progress = job.progress
            yield _format_sse_event(
                "progress",
                {
                    "jobId": str(job.id),
                    "status": job.status,
                    "progress": job.progress,
                    "message": job.progress_message or "Processing",
                },
            )

        # Send heartbeat periodically
        now = time.time()
        if now - last_heartbeat >= SSE_HEARTBEAT_INTERVAL:
            last_heartbeat = now
            yield _format_sse_event(
                "heartbeat",
                {
                    "timestamp": now,
                    "elapsed": elapsed,
                },
            )

        # Wait before next poll
        time.sleep(SSE_POLL_INTERVAL)


class JobProgressSSEView(APIView):
    """
    GET /api/v1/ai/jobs/{job_id}/stream/

    Server-Sent Events stream for job progress.

    Supports two authentication methods:
    1. Standard Authorization header (for HTTP clients)
    2. Query parameter ?token=<jwt> (for EventSource which doesn't support headers)

    Events:
    - progress: {jobId, status, progress (0-100), message}
    - completed: {jobId, status, outputData, tokensUsed, durationSeconds}
    - failed: {jobId, status, errorMessage, errorDetails, canRetry}
    - cancelled: {jobId, status, message}
    - heartbeat: {timestamp, elapsed}
    - error: {code, message}
    - timeout: {message}

    Connection auto-closes on job completion or after 5 minutes.
    """

    # Don't use IsAuthenticated as we handle auth manually for SSE token support
    permission_classes = []

    def get(self, request, job_id):
        # Try to authenticate via query parameter token (for EventSource)
        token = request.query_params.get("token")
        user = None
        organization = None

        if token:
            # Validate JWT token
            try:
                from rest_framework_simplejwt.authentication import JWTAuthentication
                from rest_framework_simplejwt.tokens import AccessToken

                jwt_auth = JWTAuthentication()
                validated_token = AccessToken(token)
                user = jwt_auth.get_user(validated_token)
                organization = getattr(user, "organization", None)
            except Exception as e:
                logger.warning(f"SSE auth failed: {e}")
                return Response(
                    {
                        "status": "error",
                        "code": "AUTHENTICATION_ERROR",
                        "message": "Invalid authentication token",
                    },
                    status=status.HTTP_401_UNAUTHORIZED,
                )
        else:
            # Try standard auth header
            if request.user and request.user.is_authenticated:
                user = request.user
                organization = getattr(user, "organization", None)
            else:
                return Response(
                    {
                        "status": "error",
                        "code": "AUTHENTICATION_ERROR",
                        "message": "Authentication required",
                    },
                    status=status.HTTP_401_UNAUTHORIZED,
                )

        # Validate job exists and user has access
        job = get_job_by_id(job_id=str(job_id), organization=organization)
        if not job:
            return Response(
                {
                    "status": "error",
                    "code": "NOT_FOUND",
                    "message": "Job not found",
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        response = StreamingHttpResponse(
            job_progress_sse_generator(str(job_id), organization), content_type="text/event-stream"
        )
        response["Cache-Control"] = "no-cache"
        response["X-Accel-Buffering"] = "no"

        return response
