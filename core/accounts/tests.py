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
