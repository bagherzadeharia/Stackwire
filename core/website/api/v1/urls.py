from django.urls import path

from website.api.v1.views import (
    IndexAPIView,
    NewsletterSignUpAPIView,
)

app_name = 'api-v1'

urlpatterns = [
    path('', IndexAPIView.as_view(), name='index'),
    path('newsletter/sign-up/', NewsletterSignUpAPIView.as_view(), name='newsletter-sign-up'),
]
