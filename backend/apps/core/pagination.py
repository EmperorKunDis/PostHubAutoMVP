"""
Custom pagination classes for PostHub API.
"""

from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response


class StandardPagePagination(PageNumberPagination):
    """
    Standard pagination with customizable page size.

    Response format:
    {
        "status": "success",
        "data": [...],
        "meta": {
            "page": 1,
            "pageSize": 20,
            "total": 150,
            "totalPages": 8
        }
    }
    """

    page_size = 20
    page_size_query_param = "page_size"
    max_page_size = 100
    page_query_param = "page"

    def get_paginated_response(self, data):
        return Response(
            {
                "status": "success",
                "data": data,
                "meta": {
                    "page": self.page.number,
                    "pageSize": self.page.paginator.per_page,
                    "total": self.page.paginator.count,
                    "totalPages": self.page.paginator.num_pages,
                },
            }
        )

    def get_paginated_response_schema(self, schema):
        return {
            "type": "object",
            "properties": {
                "status": {"type": "string", "example": "success"},
                "data": schema,
                "meta": {
                    "type": "object",
                    "properties": {
                        "page": {"type": "integer", "example": 1},
                        "pageSize": {"type": "integer", "example": 20},
                        "total": {"type": "integer", "example": 150},
                        "totalPages": {"type": "integer", "example": 8},
                    },
                },
            },
        }
