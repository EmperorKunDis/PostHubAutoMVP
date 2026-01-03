"""
Custom API renderers for PostHub.

Wraps all API responses in a standard format:

Success:
{
    "status": "success",
    "data": {...},
    "meta": {}
}

Error:
{
    "status": "error",
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "errors": {...}
}
"""

from rest_framework.renderers import JSONRenderer


class APIRenderer(JSONRenderer):
    """
    Custom JSON renderer that wraps responses in standard API format.

    Note: Error responses are already formatted by the custom exception handler.
    This renderer handles success responses.
    """

    charset = "utf-8"

    def render(self, data, accepted_media_type=None, renderer_context=None):
        response = renderer_context.get("response") if renderer_context else None

        # Don't wrap if response is already an error (handled by exception handler)
        # or if data is already in our format
        if response and response.status_code >= 400:
            # Error responses are already formatted by custom_exception_handler
            return super().render(data, accepted_media_type, renderer_context)

        # Check if data is already wrapped (from pagination or manual wrapping)
        if isinstance(data, dict) and "status" in data:
            return super().render(data, accepted_media_type, renderer_context)

        # Wrap success response
        wrapped = {"status": "success", "data": data, "meta": {}}

        return super().render(wrapped, accepted_media_type, renderer_context)
