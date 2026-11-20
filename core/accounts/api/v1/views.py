from django.http import Http404
from rest_framework import status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.authentication import JWTAuthentication
import jwt
from django.conf import settings
from rest_framework.exceptions import AuthenticationFailed

from accounts.models import User
from accounts.api.v1.serializers import UserSerializer, SimpleJWTSerializer

class UserProfileView(GenericAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def _decode_token(self, token):
        payload = jwt.decode(
            token.split(' ')[1],
            key=settings.SECRET_KEY,
            algorithms=["HS256"],
        )

        return payload['user_id']

    def get(self, request):
        try:
            token = request.headers.get("Authorization", "")
            user = get_object_or_404(User, id=self._decode_token(token))
        except Exception as e:
            raise e

        serializer = self.serializer_class(user)
        return Response(serializer.data, status=status.HTTP_200_OK)

class SimpleJWTCreateView(TokenObtainPairView):
    serializer_class = SimpleJWTSerializer
