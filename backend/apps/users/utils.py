"""
Utility functions for user management and authentication.
"""

from django.conf import settings
from django.http import HttpResponse


def set_auth_cookies(response: HttpResponse, access_token: str, refresh_token: str) -> HttpResponse:
    """
    Set HTTP-only secure cookies for authentication.

    Args:
        response: Django HttpResponse object
        access_token: JWT access token (short-lived)
        refresh_token: JWT refresh token (long-lived)

    Returns:
        HttpResponse with cookies set
    """
    # Get cookie domain from settings (support cross-subdomain if configured)
    cookie_domain = getattr(settings, "SESSION_COOKIE_DOMAIN", None)

    # Access token cookie - short-lived (15 minutes)
    response.set_cookie(
        key="access_token",
        value=access_token,
        max_age=settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds(),
        domain=cookie_domain,  # Enable cross-subdomain cookies if configured
        httponly=True,  # Cannot be accessed by JavaScript (XSS protection)
        secure=settings.SIMPLE_JWT.get("AUTH_COOKIE_SECURE", True),  # Only HTTPS in production
        samesite="Lax",  # CSRF protection
        path="/",
    )

    # Refresh token cookie - long-lived (7 days)
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        max_age=settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds(),
        domain=cookie_domain,  # Enable cross-subdomain cookies if configured
        httponly=True,
        secure=settings.SIMPLE_JWT.get("AUTH_COOKIE_SECURE", True),
        samesite="Lax",
        path="/",  # Available to all endpoints for auto-refresh
    )

    return response


def clear_auth_cookies(response: HttpResponse) -> HttpResponse:
    """
    Clear authentication cookies on logout.

    Args:
        response: Django HttpResponse object

    Returns:
        HttpResponse with cookies cleared
    """
    # Get cookie domain from settings (must match set_auth_cookies)
    cookie_domain = getattr(settings, "SESSION_COOKIE_DOMAIN", None)

    response.delete_cookie("access_token", path="/", domain=cookie_domain)
    response.delete_cookie("refresh_token", path="/", domain=cookie_domain)

    return response
