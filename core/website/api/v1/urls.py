from django.urls import path

from website.api.v1.views import (
    IndexAPIView,
    NewsletterSignUpAPIView,
)

app_name = 'api-v1'

urlpatterns = [
    path('', IndexAPIView, name='index'),
    path('newsletter/sign-up', NewsletterSignUpAPIView, name='newsletter-sign-up'),
]
