from django.urls import path, include

from accounts.api.v1.views import UserProfileView

app_name = 'api-v1'

urlpatterns = [
    path('user-profile/<str:username>', UserProfileView.as_view(), name='user-profile'),
]