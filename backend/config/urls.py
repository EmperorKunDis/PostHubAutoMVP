"""
URL configuration for PostHub project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.0/topics/http/urls/
"""

from django.conf import settings
from django.contrib import admin
from django.urls import include, path

from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

from apps.core.views import health_check

urlpatterns = [
    # Admin
    path("admin/", admin.site.urls),
    # Health check
    path("healthz/", health_check, name="health_check"),
    # API Documentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
    path("api/redoc/", SpectacularRedocView.as_view(url_name="schema"), name="redoc"),
    # API v1 endpoints
    path("api/v1/auth/", include("apps.users.urls")),
    path("api/v1/organizations/", include("apps.organizations.urls")),
    path("api/v1/companies/", include("apps.companies.urls")),
    # Phase 3+ endpoints
    path("api/v1/personas/", include("apps.personas.urls")),
    path("api/v1/content/", include("apps.content.urls")),
    # Phase 4: AI Gateway
    path("api/v1/ai/", include("apps.ai_gateway.urls")),
    # Phase 5: Billing
    path("api/v1/billing/", include("apps.billing.urls")),
]

# Debug toolbar (only in development)
if settings.DEBUG:
    try:
        import debug_toolbar

        urlpatterns = [
            path("__debug__/", include(debug_toolbar.urls)),
        ] + urlpatterns
    except ImportError:
        pass

# Prometheus metrics (only in production)
if not settings.DEBUG:
    urlpatterns += [
        path("", include("django_prometheus.urls")),
    ]
