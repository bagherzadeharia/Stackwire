import jwt
from django.conf import settings
from rest_framework import status
from mail_templated import EmailMessage
from rest_framework.views import APIView
from rest_framework.permissions import (
    IsAuthenticated,
    AllowAny,
)
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.generics import GenericAPIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from accounts.models import User
from core.utils import EmailSendThread
from accounts.api.v1.serializers import (
    UserSerializer,
    SimpleJWTSerializer,
    UserSignUpSerializer,
)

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
            return Response(
                {
                    'detail': str(e),
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = self.serializer_class(user)
        return Response(serializer.data, status=status.HTTP_200_OK)

class SimpleJWTCreateView(TokenObtainPairView):
    serializer_class = SimpleJWTSerializer
    permission_classes = [AllowAny]

class UserSignUpView(GenericAPIView):
    serializer_class = UserSignUpSerializer

    def get_tokens_for_user(self, user):
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid(raise_exception=True):
            serializer.save()
            email = serializer.validated_data["email"]
            data = {
                "email": email,
            }

            userObject = get_object_or_404(User, email=email)
            userActivationToken = self.get_tokens_for_user(userObject)
            activationEmail = EmailMessage(
                "email/activation-email.tpl",
                {
                    "token": userActivationToken,
                },
                "admin@admin.com",
                [email],
            )
            EmailSendThread(activationEmail).start()
            return Response(data, status=status.HTTP_201_CREATED)

        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserActivationConfirmView(APIView):
    def _decode_token(self, token):
        payload = jwt.decode(
            token,
            key=settings.SECRET_KEY,
            algorithms=["HS256"],
        )
        return payload['user_id']

    def get_tokens_for_user(self, user):
        refresh = RefreshToken.for_user(user)
        return str(refresh.access_token)

    def get(self, request, token, *args, **kwargs):
        try:
            userID = self._decode_token(token)
        except Exception as e:
            return Response(
                {
                    'detail': str(e),
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.get(pk=userID)

        if user.is_active:
            return Response(
                {"details": "User has already been activated"},
                status=status.HTTP_200_OK,
            )
        else:
            user.is_active = True
            user.save()
            return Response(
                {"details": "User has been activated successfully"},
                status=status.HTTP_200_OK,
            )

class ForgotPasswordAPIView(GenericAPIView):
    pass