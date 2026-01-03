"""
URL configuration for AI Gateway API.

All endpoints are prefixed with /api/v1/ai/
"""

from django.urls import path

from apps.ai_gateway.apis import (
    CompanyJobsListView,
    CompanyJobStatsView,
    GenerateBlogPostView,
    GenerateCompanyDNAView,
    GeneratePersonasView,
    GenerateSocialPostsView,
    GenerateTopicsView,
    JobCancelView,
    JobProgressSSEView,
    JobStatusView,
)

app_name = "ai_gateway"

urlpatterns = [
    # ==========================================================================
    # GENERATION ENDPOINTS - Company specific
    # ==========================================================================
    # DNA scraping
    path("companies/<uuid:company_id>/scrape-dna/", GenerateCompanyDNAView.as_view(), name="scrape-dna"),
    # Persona generation
    path("companies/<uuid:company_id>/generate-personas/", GeneratePersonasView.as_view(), name="generate-personas"),
    # Topic generation
    path("companies/<uuid:company_id>/generate-topics/", GenerateTopicsView.as_view(), name="generate-topics"),
    # Blog post generation
    path("companies/<uuid:company_id>/generate-blogpost/", GenerateBlogPostView.as_view(), name="generate-blogpost"),
    # Social posts generation
    path("companies/<uuid:company_id>/generate-social/", GenerateSocialPostsView.as_view(), name="generate-social"),
    # ==========================================================================
    # JOB STATUS ENDPOINTS
    # ==========================================================================
    # Single job status
    path("jobs/<uuid:job_id>/", JobStatusView.as_view(), name="job-status"),
    # Cancel job
    path("jobs/<uuid:job_id>/cancel/", JobCancelView.as_view(), name="job-cancel"),
    # Job progress SSE stream
    path("jobs/<uuid:job_id>/stream/", JobProgressSSEView.as_view(), name="job-stream"),
    # Company job list
    path("companies/<uuid:company_id>/jobs/", CompanyJobsListView.as_view(), name="company-jobs"),
    # Company job stats
    path("companies/<uuid:company_id>/jobs/stats/", CompanyJobStatsView.as_view(), name="company-job-stats"),
]
