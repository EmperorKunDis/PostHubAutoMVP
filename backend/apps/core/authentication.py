"""
Cookie-based JWT Authentication for PostHub.

SECURITY: Uses HTTP-only cookies instead of localStorage to prevent XSS token theft.
Tokens are never accessible by JavaScript in the browser.
"""

import logging
from typing import Optional, Tuple

from django.conf import settings
from django.contrib.auth import get_user_model

from rest_framework.authentication import BaseAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.request import Request

import jwt

User = get_user_model()
logger = logging.getLogger(__name__)


class CookieJWTAuthentication(BaseAuthentication):
    """
    JWT authentication using HTTP-only cookies.

    Reads access_token from HTTP-only cookie instead of Authorization header.
    This prevents XSS attacks from stealing authentication tokens.
    """

    def authenticate(self, request: Request) -> Optional[Tuple[User, None]]:
        """
        Authenticate the request using JWT from HTTP-only cookie.

        Returns:
            Tuple of (user, None) if authentication succeeds
            None if no authentication attempted (no cookie present)

        Raises:
            AuthenticationFailed if token is invalid or expired
        """
        # Try to get token from cookie
        access_token = request.COOKIES.get("access_token")

        if not access_token:
            # No token in cookie - no authentication attempted
            return None

        try:
            # Decode and verify JWT token
            signing_key = settings.SIMPLE_JWT.get("SIGNING_KEY", settings.SECRET_KEY)
            payload = jwt.decode(access_token, signing_key, algorithms=["HS256"])

            # Get user from payload
            user_id = payload.get("user_id")
            if not user_id:
                raise AuthenticationFailed("Invalid token payload")

            user = User.objects.select_related("organization").get(id=user_id)

            # Verify user is active
            if not user.is_active:
                raise AuthenticationFailed("User account is disabled")

            return (user, None)

        except jwt.ExpiredSignatureError:
            logger.warning("Expired JWT token in cookie")
            # Return None instead of raising - allows AllowAny endpoints to proceed
            return None
        except jwt.InvalidTokenError as e:
            logger.warning(f"Invalid JWT token: {e}")
            # Return None instead of raising - allows AllowAny endpoints to proceed
            return None
        except User.DoesNotExist:
            logger.warning(f"User {user_id} from JWT not found")
            # Return None instead of raising - allows AllowAny endpoints to proceed
            return None

    def authenticate_header(self, request: Request) -> str:
        """
        Return WWW-Authenticate header for 401 responses.
        """
        return 'Cookie realm="api"'
