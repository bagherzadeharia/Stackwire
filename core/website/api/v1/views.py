from rest_framework import status
from django.core.cache import cache
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework.generics import GenericAPIView

from website.models import Member
from website.api.v1.serializers import (
    MessageSerializer,
    NewsletterSignUpSerializer,
)
from website.tasks import landing_page_feed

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
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"].strip().lower()
        if Member.objects.filter(email__iexact=email).exists():
            return Response(
                {
                    "already_member": True,
                    "message": "You're already a member of the newsletter.",
                },
                status=status.HTTP_200_OK,
            )

        Member.objects.create(email=email)
        return Response(
            {
                "already_member": False,
                "message": f"You've been added as a member. Future newsletters will be sent to {email}.",
            },
            status=status.HTTP_201_CREATED,
        )

class MessageAPIView(GenericAPIView):
    serializer_class = MessageSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
