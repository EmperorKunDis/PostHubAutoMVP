"""
Core views including health check endpoint.
"""

from django.core.cache import cache
from django.db import connection
from django.http import JsonResponse

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    """
    Health check endpoint for container orchestration.

    Returns:
        200: {"status": "healthy", "database": "ok", "cache": "ok"}
        503: {"status": "unhealthy", "error": "..."}
    """
    health_status = {
        "status": "healthy",
        "database": "unknown",
        "cache": "unknown",
    }

    # Check database connection using Django ORM method
    try:
        connection.ensure_connection()
        health_status["database"] = "ok"
    except Exception as e:
        health_status["database"] = f"error: {str(e)}"
        health_status["status"] = "unhealthy"

    # Check cache connection
    try:
        cache.set("health_check", "ok", timeout=10)
        if cache.get("health_check") == "ok":
            health_status["cache"] = "ok"
        else:
            health_status["cache"] = "error: cache read failed"
            health_status["status"] = "unhealthy"
    except Exception as e:
        health_status["cache"] = f"error: {str(e)}"
        health_status["status"] = "unhealthy"

    status_code = 200 if health_status["status"] == "healthy" else 503
    return JsonResponse(health_status, status=status_code)
