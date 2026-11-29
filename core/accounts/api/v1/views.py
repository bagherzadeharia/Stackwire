import jwt
from django.conf import settings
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
from django.shortcuts import get_object_or_404
from rest_framework.generics import GenericAPIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from accounts.models import User
from accounts.api.v1.serializers import (
    UserSerializer,
    SimpleJWTSerializer,
    UserSignUpSerializer,
    ChangePasswordSerializer,
    ForgetPasswordSerializer,
    ForgetPasswordConfirmSerializer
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
            userID = self._decode_token(token)
        except Exception as e:
            return Response(
                {
                    'detail': str(e),
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        key = f'accounts:user:{userID}'
        data = cache.get(key)
        if data is None:
            user = get_object_or_404(User, id=userID)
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
        return token.access_token

    def post(self, request, *args, **kwargs):
        serializer = self.serializer_class(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        token = self._get_token(user)
        email = EmailMessage(
            'email/reset-password.tpl',
            {
                'token': token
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

    def put(self, request, token, *args, **kwargs):
        try:
            decodedToken = AccessToken(token)
            userID = decodedToken["user_id"]
        except TokenError as e:
            print(e.args)
            return Response(
                {"detail": "Invalid or expired token"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.get(
            pk=userID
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
        try:
            decodedToken = AccessToken(token)
            userID = decodedToken["user_id"]
        except TokenError as e:
            print(e.args)
            return Response(
                {"detail": "Invalid or expired token"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.get(
            pk=userID
        )

        return Response(
            status=status.HTTP_200_OK
        )