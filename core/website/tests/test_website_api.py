from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from website.models import Member

class NewsletterSignUpTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.url = "/api/v1/newsletter/sign-up/"

    def test_creates_normalized_member(self):
        response = self.client.post(
            self.url,
            {"email": "  Engineer@Example.COM  "},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Member.objects.filter(email="engineer@example.com").exists())
        self.assertFalse(response.data["already_member"])

    def test_duplicate_subscription_is_idempotent(self):
        Member.objects.create(email="engineer@example.com")

        response = self.client.post(
            self.url,
            {"email": "ENGINEER@example.com"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["already_member"])
        self.assertEqual(Member.objects.filter(email__iexact="engineer@example.com").count(), 1)
