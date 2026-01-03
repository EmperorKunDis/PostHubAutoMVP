"""
Custom exception handling for PostHub API.

Error response format:
{
    "status": "error",
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "errors": {...}  # Field-level errors (optional)
}
"""

from rest_framework import status
from rest_framework.exceptions import (
    AuthenticationFailed,
    NotAuthenticated,
    NotFound,
    PermissionDenied,
    Throttled,
    ValidationError,
)
from rest_framework.response import Response
from rest_framework.views import exception_handler


# Error codes
class ErrorCode:
    VALIDATION_ERROR = "VALIDATION_ERROR"
    AUTHENTICATION_ERROR = "AUTHENTICATION_ERROR"
    PERMISSION_DENIED = "PERMISSION_DENIED"
    NOT_FOUND = "NOT_FOUND"
    RATE_LIMITED = "RATE_LIMITED"
    AI_SERVICE_ERROR = "AI_SERVICE_ERROR"
    PAYMENT_REQUIRED = "PAYMENT_REQUIRED"
    SUBSCRIPTION_LIMIT = "SUBSCRIPTION_LIMIT"
    INTERNAL_ERROR = "INTERNAL_ERROR"


# Custom exception classes - defined before handler
class APIException(Exception):
    """Base exception for custom API errors."""

    status_code = status.HTTP_500_INTERNAL_SERVER_ERROR
    error_code = ErrorCode.INTERNAL_ERROR
    message = "An error occurred"

    def __init__(self, message=None, errors=None):
        if message:
            self.message = message
        self.errors = errors


class AIServiceException(APIException):
    """Raised when AI service fails."""

    status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    error_code = ErrorCode.AI_SERVICE_ERROR
    message = "AI service temporarily unavailable"


class PaymentRequiredException(APIException):
    """Raised when payment is required."""

    status_code = status.HTTP_402_PAYMENT_REQUIRED
    error_code = ErrorCode.PAYMENT_REQUIRED
    message = "Payment required"


# Alias for easier import
PaymentRequired = PaymentRequiredException


class SubscriptionLimitException(APIException):
    """Raised when subscription limit is exceeded."""

    status_code = status.HTTP_403_FORBIDDEN
    error_code = ErrorCode.SUBSCRIPTION_LIMIT
    message = "Subscription limit exceeded"


class TierLimitExceeded(APIException):
    """Raised when tier limit is exceeded (companies, personas, posts)."""

    status_code = status.HTTP_403_FORBIDDEN
    error_code = ErrorCode.SUBSCRIPTION_LIMIT
    message = "Tier limit exceeded"


def custom_exception_handler(exc, context):
    """
    Custom exception handler that returns consistent error response format.
    """
    # Handle our custom APIException subclasses first
    if isinstance(exc, APIException):
        error_response = {
            "status": "error",
            "code": exc.error_code,
            "message": exc.message,
            "errors": exc.errors if hasattr(exc, "errors") else None,
        }
        return Response(error_response, status=exc.status_code)

    # Call REST framework's default exception handler
    response = exception_handler(exc, context)

    if response is None:
        # Unhandled exception
        return None

    # Build custom error response
    error_response = {
        "status": "error",
        "code": ErrorCode.INTERNAL_ERROR,
        "message": "An error occurred",
        "errors": None,
    }

    # Map exception types to error codes
    if isinstance(exc, ValidationError):
        error_response["code"] = ErrorCode.VALIDATION_ERROR
        error_response["message"] = "Invalid input data"
        error_response["errors"] = response.data
    elif isinstance(exc, (AuthenticationFailed, NotAuthenticated)):
        error_response["code"] = ErrorCode.AUTHENTICATION_ERROR
        error_response["message"] = str(exc.detail) if hasattr(exc, "detail") else "Authentication failed"
    elif isinstance(exc, PermissionDenied):
        error_response["code"] = ErrorCode.PERMISSION_DENIED
        error_response["message"] = str(exc.detail) if hasattr(exc, "detail") else "Permission denied"
    elif isinstance(exc, NotFound):
        error_response["code"] = ErrorCode.NOT_FOUND
        error_response["message"] = str(exc.detail) if hasattr(exc, "detail") else "Resource not found"
    elif isinstance(exc, Throttled):
        error_response["code"] = ErrorCode.RATE_LIMITED
        error_response["message"] = f"Rate limit exceeded. Try again in {exc.wait} seconds."
    else:
        # Generic error
        error_response["message"] = str(exc.detail) if hasattr(exc, "detail") else str(exc)

    response.data = error_response
    return response
