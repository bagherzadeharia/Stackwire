from rest_framework import status
from django.core.cache import cache
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import AllowAny

from website.tasks import landing_page_feed
from website.api.v1.serializers import (
    MessageSerializer,
    NewsletterSignUpSerializer,
)

class IndexAPIView(APIView):
    def get(self, request, *args, **kwargs):
        data = cache.get("landing")
        if data is None:
            if cache.add("landing_lock", 1, timeout=30):
                try:
                    landing_page_feed()
                finally:
                    cache.delete("landing_lock")
            data = cache.get("landing")

        return Response(
            data or {"message": "Nothing's Here!"},
            status=status.HTTP_200_OK,
        )

class NewsletterSignUpAPIView(GenericAPIView):
    serializer_class = NewsletterSignUpSerializer

    def post(self, request, *args, **kwargs):
        # serializer = self.serializer_class()
        pass


class MessageAPIView(GenericAPIView):
    serializer_class = MessageSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
