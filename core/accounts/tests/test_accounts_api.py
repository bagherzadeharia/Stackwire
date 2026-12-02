from django.core.cache import cache
from django.test import TestCase, override_settings
from rest_framework.test import APIClient

from accounts.models import User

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
