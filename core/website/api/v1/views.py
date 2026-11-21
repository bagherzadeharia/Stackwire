from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.generics import GenericAPIView

from website.api.v1.serializers import NewsletterSignUpSerializer

class IndexAPIView(APIView):
    def get(self, request, *args, **kwargs):
        data = {
            'data': 'data',
        }
        return Response(data, status=status.HTTP_200_OK)

class NewsletterSignUpAPIView(GenericAPIView):
    serializer_class = NewsletterSignUpSerializer

    def post(self, request, *args, **kwargs):
        # serializer = self.serializer_class()
        pass
