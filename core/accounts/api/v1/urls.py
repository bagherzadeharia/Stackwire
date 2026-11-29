from django.urls import path
from rest_framework_simplejwt.views import (
    TokenRefreshView,
    TokenVerifyView,
)

from accounts.api.v1.views import (
    UserProfileView,
    UserSignUpView,
    SimpleJWTCreateView,
    UserActivationConfirmView,
    ChangePasswordAPIView,
    ForgetPasswordAPIView,
    ForgetPasswordConfirmAPIView,
)

app_name = 'api-v1'

urlpatterns = [
    path('user-profile/', UserProfileView.as_view(), name='user-profile'),
    path('sign-up/', UserSignUpView.as_view(), name='sign-up'),
    path('jwt/create/', SimpleJWTCreateView.as_view(), name='jwt-create'),
    path('jwt/refresh/', TokenRefreshView.as_view(), name='jwt-refresh'),
    path('jwt/verify/', TokenVerifyView.as_view(), name='jwt-verify'),
    path('activation/confirm/<str:token>', UserActivationConfirmView.as_view(), name='user-activation'),
    path('change/password/', ChangePasswordAPIView.as_view(), name='change-password'),
    path('reset/password/', ForgetPasswordAPIView.as_view(), name='forget-password'),
    path('reset/password/confirm/<str:token>/', ForgetPasswordConfirmAPIView.as_view(), name='forget-password-confirm'),
]
