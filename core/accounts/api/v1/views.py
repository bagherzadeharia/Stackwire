import jwt
from datetime import timedelta
from django.conf import settings
from urllib.parse import urlsplit
from rest_framework import status
from django.core.cache import cache
from core.utils import EmailSendThread
from mail_templated import EmailMessage
from rest_framework.views import APIView
from rest_framework.permissions import (
    IsAuthenticated,
    AllowAny,
)
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import (
    AccessToken,
    RefreshToken,
)
from django.shortcuts import get_object_or_404
from rest_framework.generics import GenericAPIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.views import TokenObtainPairView

from accounts.models import User
from accounts.api.v1.serializers import (
    UserSerializer,
    SimpleJWTSerializer,
    UserSignUpSerializer,
    ChangePasswordSerializer,
    ForgetPasswordSerializer,
    ForgetPasswordConfirmSerializer
)

def _get_email_site_url(request):
    origin = request.headers.get("Origin", "").rstrip("/")
    if origin in settings.CORS_ALLOWED_ORIGINS:
        return origin

    host = request.get_host()
    hostname = urlsplit(f"//{host}").hostname
    if hostname and hostname not in {"localhost", "127.0.0.1", "::1"}:
        origin_parts = urlsplit(origin)
        if origin_parts.scheme in {"http", "https"} and origin_parts.netloc == host:
            return origin
        return f"{request.scheme}://{host}"

    return settings.SITE_URL.rstrip("/")

class UserProfileView(GenericAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get(self, request):
        key = f'accounts:user:{request.user.id}'
        data = cache.get(key)
        if data is None:
            user = get_object_or_404(User, id=request.user.id)
            serializer = self.serializer_class(user)
            cache.set(key, serializer.data, timeout=(8 * 3600))
            return Response(serializer.data, status=status.HTTP_200_OK)

        return Response(data, status=status.HTTP_200_OK)

    def put(self, request, *args, **kwargs):
        serializer = self.get_serializer(request.user, data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        cache.delete(f'accounts:user:{user.id}')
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
                    "site_url": _get_email_site_url(request),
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
        return {
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }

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
            message = "User has already been activated"
        else:
            user.is_active = True
            user.save()
            message = "User has been activated successfully"

        return Response(
            {"details": message, **self.get_tokens_for_user(user)},
            status=status.HTTP_200_OK,
        )

class ChangePasswordAPIView(GenericAPIView):
    model = User
    permission_classes = [IsAuthenticated]
    serializer_class = ChangePasswordSerializer

    def get_object(self, queryset=None):
        return self.request.user

    def put(self, request, *args, **kwargs):
        self.object = self.get_object()
        serializer = self.serializer_class(data=request.data)
        if serializer.is_valid(raise_exception=True):
            if not self.object.check_password(serializer.data.get('old_password')):
                return Response(
                    {
                        "old_password": ["Wrong Password"],
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )
            else:
                self.object.set_password(serializer.data.get('new_password'))
                self.object.save()
                response = {
                    'status': 'Success',
                    'code': status.HTTP_200_OK,
                    'message': 'Password Updated Successfully',
                    'data': []
                }
                return Response(response)

        else:
            return Response(
                {
                    'detail': list(serializer.errors)
                },
                status=status.HTTP_400_BAD_REQUEST
            )

class ForgetPasswordAPIView(GenericAPIView):
    serializer_class = ForgetPasswordSerializer

    def _get_token(self, user):
        token = RefreshToken.for_user(user)
        access_token = token.access_token
        access_token["token_purpose"] = "password_reset"
        access_token.set_exp(lifetime=timedelta(hours=1))
        return access_token

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token = self._get_token(user)
        email = EmailMessage(
            'email/reset-password.tpl',
            {
                'token': token,
                'site_url': _get_email_site_url(request),
            },
            'admin@admin.com',
            [user.email]
        )
        EmailSendThread(email).start()
        return Response(
            {
                "details": 'Password Reset email has been sent to your email address'
            },
            status=status.HTTP_200_OK
        )

class ForgetPasswordConfirmAPIView(GenericAPIView):
    serializer_class = ForgetPasswordConfirmSerializer

    def _get_reset_user(self, token):
        try:
            decoded_token = AccessToken(token)
            if decoded_token.payload.get("token_purpose") != "password_reset":
                return None
            return User.objects.filter(pk=decoded_token["user_id"]).first()
        except (KeyError, TokenError):
            return None

    def put(self, request, token, *args, **kwargs):
        user = self._get_reset_user(token)
        if user is None:
            return Response(
                {"detail": "Invalid or expired password reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        response = {
            'status': 'Success',
            'code': status.HTTP_200_OK,
            'message': 'Password Updated Successfully',
            'data': []
        }
        return Response(response)

    def get(self, request, token, *args, **kwargs):
        if self._get_reset_user(token) is None:
            return Response(
                {"detail": "Invalid or expired password reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response({"valid": True}, status=status.HTTP_200_OK)