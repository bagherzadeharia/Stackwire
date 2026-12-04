from django.urls import reverse
from rest_framework import status
from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from blog.models import (
    Tag,
    Post,
    Comment,
    Category,
)
from accounts.models import User

@override_settings(
    CACHES={
        "default": {
            "BACKEND": "django.core.cache.backends.locmem.LocMemCache",
            "LOCATION": "blog-api-tests",
        }
    }
)
class BlogAPITests(APITestCase):
    """Integration tests for the public blog API endpoints."""

    def setUp(self):
        cache.clear()
        self.author = User.objects.create_user(
            email="author@example.com",
            password="test-password",
            username="author",
            full_name="Blog Author",
            is_active=True,
        )
        self.reader = User.objects.create_user(
            email="reader@example.com",
            password="test-password",
            username="reader",
            full_name="Blog Reader",
            is_active=True,
        )
        self.category = Category.objects.create(name="Django")
        self.tag = Tag.objects.create(name="Python")
        self.post = self.make_post("Published post")
        self.post.category.add(self.category)
        self.post.tags.add(self.tag)
        self.unpublished_post = self.make_post("Draft post", is_published=False)

    def make_post(self, title, *, author=None, is_published=True):
        return Post.objects.create(
            title=title,
            content="A short test post with enough words to be readable.",
            author=author or self.author,
            is_published=is_published,
        )

    def test_post_list_only_returns_published_posts(self):
        response = self.client.get("/blog/api/v1/posts/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual([item["title"] for item in response.data["results"]], ["Published post"])

    def test_post_list_search_filters_by_title(self):
        self.make_post("Unrelated article")

        response = self.client.get("/blog/api/v1/posts/?search=Published%20post")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual([item["title"] for item in response.data["results"]], ["Published post"])

    def test_anonymous_users_cannot_write_posts(self):
        collection_url = "/blog/api/v1/posts/"
        detail_url = f"{collection_url}{self.post.slug}/"

        create_response = self.client.post(collection_url, {"title": "Injected post"})
        update_response = self.client.patch(detail_url, {"title": "Changed title"})
        delete_response = self.client.delete(detail_url)

        self.assertEqual(create_response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.assertEqual(update_response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.assertEqual(delete_response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.post.refresh_from_db()
        self.assertEqual(self.post.title, "Published post")

    def test_authenticated_users_cannot_write_posts(self):
        self.client.force_authenticate(user=self.reader)
        collection_url = "/blog/api/v1/posts/"
        detail_url = f"{collection_url}{self.post.slug}/"

        create_response = self.client.post(collection_url, {"title": "Injected post"})
        update_response = self.client.patch(detail_url, {"title": "Changed title"})
        delete_response = self.client.delete(detail_url)

        self.assertEqual(create_response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.assertEqual(update_response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.assertEqual(delete_response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)
        self.post.refresh_from_db()
        self.assertEqual(self.post.title, "Published post")

    def test_category_and_tag_list_endpoints(self):
        categories = self.client.get("/blog/api/v1/categories/")
        tags = self.client.get("/blog/api/v1/tags/")

        self.assertEqual(categories.status_code, status.HTTP_200_OK)
        self.assertEqual(
            categories.data,
            [{"id": self.category.id, "name": self.category.name, "slug": self.category.slug}],
        )
        self.assertEqual(tags.status_code, status.HTTP_200_OK)
        self.assertEqual(
            tags.data,
            [{"id": self.tag.id, "name": self.tag.name, "slug": self.tag.slug}],
        )

    @override_settings(FRONTEND_URL="https://frontend.example")
    def test_post_detail_includes_author_and_comments(self):
        comment = Comment.objects.create(
            post=self.post, user=self.reader, content="A helpful comment", approved=True
        )

        response = self.client.get(f"/blog/api/v1/posts/{self.post.slug}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["title"], self.post.title)
        self.assertEqual(response.data["author_info"]["username"], self.author.username)
        self.assertEqual(response.data["comments"][0]["user_full_name"], self.reader.full_name)
        self.assertEqual(response.data["comments"][0]["content"], comment.content)
        self.assertEqual(
            response.data["full_url"],
            f"https://frontend.example/posts/{self.post.slug}",
        )
        self.assertEqual(
            response.data["category"][0]["full_url"],
            "https://frontend.example/posts?category=django",
        )
        self.assertEqual(
            response.data["tags"][0]["full_url"],
            "https://frontend.example/posts?tag=python",
        )

    def test_unpublished_post_is_not_retrievable(self):
        response = self.client.get(f"/blog/api/v1/posts/{self.unpublished_post.slug}/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data, {"error": "Post not found"})

    def test_category_endpoint_returns_only_matching_published_posts(self):
        response = self.client.get(f"/blog/api/v1/category/{self.category.slug}")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["title"] for item in response.data["results"]], [self.post.title])

    def test_missing_category_returns_not_found(self):
        response = self.client.get("/blog/api/v1/category/missing")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data, {"error": "Category not found"})

    def test_tag_endpoint_returns_only_matching_published_posts(self):
        response = self.client.get(f"/blog/api/v1/tag/{self.tag.slug}")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["title"] for item in response.data["results"]], [self.post.title])

    def test_missing_tag_returns_not_found(self):
        response = self.client.get("/blog/api/v1/tag/missing")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(response.data, {"error": "Tag not found"})

    def test_author_endpoint_returns_published_posts_and_author_info(self):
        response = self.client.get(f"/blog/api/v1/author/{self.author.username}")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["title"] for item in response.data["results"]], [self.post.title])
        self.assertEqual(response.data["author_info"]["username"], self.author.username)

    def test_missing_author_returns_not_found(self):
        response = self.client.get("/blog/api/v1/author/missing")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_comment_endpoint_requires_authentication(self):
        url = reverse(
            "blog:api-v1:comment",
            kwargs={"postSlug": self.post.slug},
        )
        response = self.client.post(url, {"content": "Unauthenticated comment"})

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(Comment.objects.filter(post=self.post).exists())
