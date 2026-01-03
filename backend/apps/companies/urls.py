"""
URL configuration for companies app.
"""

from django.urls import path

from .apis import (
    AdminCompanyListView,
    CompanyDetailView,
    CompanyDNAView,
    CompanyOnboardingView,
    CompanyScrapeView,
    CompanySearchView,
    MyCompaniesView,
)

app_name = "companies"

urlpatterns = [
    # Company search (Google Places)
    path("search/", CompanySearchView.as_view(), name="company-search"),
    path("scrape/", CompanyScrapeView.as_view(), name="company-scrape"),
    # Current user's companies
    path("", MyCompaniesView.as_view(), name="my-companies"),
    # Company details
    path("<uuid:company_id>/", CompanyDetailView.as_view(), name="company-detail"),
    path("<uuid:company_id>/dna/", CompanyDNAView.as_view(), name="company-dna"),
    path("<uuid:company_id>/onboarding/", CompanyOnboardingView.as_view(), name="company-onboarding"),
    # Admin endpoints
    path("admin/all/", AdminCompanyListView.as_view(), name="admin-company-list"),
]
