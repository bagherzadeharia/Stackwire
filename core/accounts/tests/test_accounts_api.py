from django.core.cache import cache
from django.template.loader import render_to_string
from rest_framework.test import APIClient
from django.test import RequestFactory, TestCase, override_settings
from rest_framework_simplejwt.tokens import AccessToken, RefreshToken

from accounts.api.v1.views import (
    ForgetPasswordAPIView,
    _get_email_site_url,
)
from accounts.models import User


class AccountEmailLinkTests(TestCase):
    @override_settings(
        ALLOWED_HOSTS=["app.example.com"],
        CORS_ALLOWED_ORIGINS=[],
        SITE_URL="http://localhost:8000",
    )
    def test_auth_email_site_url_uses_public_forwarded_host(self):
        request = RequestFactory().post(
            "/accounts/api/v1/reset/password/",
            secure=True,
            HTTP_HOST="app.example.com",
        )

        self.assertEqual(
            _get_email_site_url(request),
            "https://app.example.com",
        )

    def test_activation_email_uses_frontend_route(self):
        rendered = render_to_string(
            "email/activation-email.tpl",
            {"site_url": "https://frontend.example", "token": "activation-token"},
        )

        self.assertIn("https://frontend.example/activation/confirm/activation-token", rendered)
        self.assertNotIn("127.0.0.1:8000", rendered)

    def test_password_reset_email_uses_frontend_route(self):
        rendered = render_to_string(
            "email/reset-password.tpl",
            {"site_url": "https://frontend.example", "token": "reset-token"},
        )

        self.assertIn(
            "https://frontend.example/reset-password/confirm/reset-token/",
            rendered,
        )
        self.assertNotIn("127.0.0.1:8000", rendered)


class PasswordResetTokenValidationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="reset@example.com",
            password="test-password",
            username="reset-user",
        )
        self.user.is_active = True
        self.user.save(update_fields=["is_active"])
        self.client = APIClient()

    def test_valid_reset_token_is_accepted_by_validation_endpoint(self):
        token = str(ForgetPasswordAPIView()._get_token(self.user))

        response = self.client.get(
            f"/accounts/api/v1/reset/password/confirm/{token}/"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data, {"valid": True})

    def test_regular_access_token_is_rejected_as_reset_token(self):
        token = str(AccessToken.for_user(self.user))

        response = self.client.get(
            f"/accounts/api/v1/reset/password/confirm/{token}/"
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(
            response.data["detail"],
            "Invalid or expired password reset link.",
        )

    def test_valid_reset_token_can_change_password(self):
        token = str(ForgetPasswordAPIView()._get_token(self.user))
        new_password = "Brand-new-secure-password-42!"

        response = self.client.put(
            f"/accounts/api/v1/reset/password/confirm/{token}/",
            {
                "new_password": new_password,
                "new_password_repeat": new_password,
            },
            format="json",
        )

        self.user.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertTrue(self.user.check_password(new_password))


class AccountActivationTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="activation@example.com",
            password="test-password",
            username="activation-user",
        )
        self.client = APIClient()

    def test_activation_activates_user_and_returns_authenticated_tokens(self):
        activation_token = str(
            RefreshToken.for_user(self.user).access_token
        )

        response = self.client.get(
            f"/accounts/api/v1/activation/confirm/{activation_token}"
        )

        self.user.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertTrue(self.user.is_active)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

        access_token = AccessToken(response.data["access"])
        self.assertEqual(str(access_token["user_id"]), str(self.user.id))

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {response.data['access']}"
        )
        profile_response = self.client.get("/accounts/api/v1/user-profile/")
        self.assertEqual(profile_response.status_code, 200)


@override_settings(
    CACHES={
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "user-profile-tests",
        }
    }
)
class UserProfileViewTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="profile@example.com",
            password="test-password",
            username="profile-user",
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

    def test_put_updates_authenticated_users_profile_and_invalidates_cache(self):
        cache_key = f"accounts:user:{self.user.id}"
        cache.set(cache_key, {"username": "stale-username"})

        response = self.client.put(
            "/accounts/api/v1/user-profile/",
            {
                "username": "updated-user",
                "email": self.user.email,
                "full_name": "Updated Name",
                "bio": "Updated bio",
            },
            format="json",
        )

        self.user.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["username"], "updated-user")
        self.assertEqual(response.data["full_name"], "Updated Name")
        self.assertEqual(self.user.bio, "Updated bio")
        self.assertIsNone(cache.get(cache_key))

    def test_put_rejects_username_used_by_another_user(self):
        User.objects.create_user(
            email="another@example.com",
            password="test-password",
            username="another-user",
        )

        response = self.client.put(
            "/accounts/api/v1/user-profile/",
            {
                "username": "another-user",
                "email": self.user.email,
                "full_name": "Updated Name",
                "bio": "Updated bio",
            },
            format="json",
        )

        self.user.refresh_from_db()
        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.user.username, "profile-user")

    def test_authenticated_user_can_change_password(self):
        new_password = "Brand-new-secure-password-42!"

        response = self.client.put(
            "/accounts/api/v1/change/password/",
            {
                "old_password": "test-password",
                "new_password": new_password,
                "new_password_repeat": new_password,
            },
            format="json",
        )

        self.user.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertTrue(self.user.check_password(new_password))
        self.assertFalse(self.user.check_password("test-password"))

    def test_password_change_rejects_incorrect_old_password(self):
        response = self.client.put(
            "/accounts/api/v1/change/password/",
            {
                "old_password": "incorrect-password",
                "new_password": "Brand-new-secure-password-42!",
                "new_password_repeat": "Brand-new-secure-password-42!",
            },
            format="json",
        )

        self.user.refresh_from_db()
        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.data["old_password"], ["Wrong Password"])
        self.assertTrue(self.user.check_password("test-password"))

    def test_password_change_rejects_mismatched_confirmation(self):
        response = self.client.put(
            "/accounts/api/v1/change/password/",
            {
                "old_password": "test-password",
                "new_password": "Brand-new-secure-password-42!",
                "new_password_repeat": "Different-secure-password-42!",
            },
            format="json",
        )

        self.user.refresh_from_db()
        self.assertEqual(response.status_code, 400)
        self.assertIn("detail", response.data)
        self.assertTrue(self.user.check_password("test-password"))

    def test_password_change_requires_authentication(self):
        client = APIClient()

        response = client.put(
            "/accounts/api/v1/change/password/",
            {
                "old_password": "test-password",
                "new_password": "Brand-new-secure-password-42!",
                "new_password_repeat": "Brand-new-secure-password-42!",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 401)
