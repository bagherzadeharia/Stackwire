from rest_framework.response import Response
from rest_framework.pagination import PageNumberPagination

class PostResultPagination(PageNumberPagination):
    page_size = 12
    max_page_size = 12
    page_query_param = 'page'

    def get_paginated_response(self, data):
        return Response(
            {
                "links": {
                    "next": self.get_next_link(),
                    "previous": self.get_previous_link(),
                },
                "count": self.page.paginator.count,
                "results": data,
            }
        )
