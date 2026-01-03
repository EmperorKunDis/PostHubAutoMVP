"""
URL configuration for organizations app.
"""

from django.urls import path

from .apis import (
    MyOrganizationView,
    MySubscriptionView,
    OrganizationDetailView,
    OrganizationListView,
    OrganizationStatsView,
    PlanListView,
)

app_name = "organizations"

urlpatterns = [
    # Current user's organization
    path("me/", MyOrganizationView.as_view(), name="my-organization"),
    path("me/subscription/", MySubscriptionView.as_view(), name="my-subscription"),
    # Plans
    path("plans/", PlanListView.as_view(), name="plan-list"),
    # Admin endpoints
    path("", OrganizationListView.as_view(), name="organization-list"),
    path("stats/", OrganizationStatsView.as_view(), name="organization-stats"),
    path("<uuid:organization_id>/", OrganizationDetailView.as_view(), name="organization-detail"),
]
