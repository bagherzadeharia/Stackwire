from celery import shared_task
from django.core.cache import cache
from django.utils.timezone import (
    now,
    timedelta,
)

from blog.models import (
    Post,
    Category,
)
from blog.api.v1.serializers import PostSerializer

@shared_task
def landing_page_feed():
    t = now()
    t30, t12 = t - timedelta(minutes=30), t - timedelta(hours=12)

    posts = list(
        Post.objects
        .select_related("author")
        .prefetch_related("tags")
        .filter(created_at__gt=t - timedelta(hours=24))
        .order_by("-created_at")[:500]
    )

    feed = [p for p in posts if p.created_at > t12]
    trend = sorted(posts, key=lambda p: p.views, reverse=True)[:5]
    hot = max((p for p in posts if p.created_at > t30),
              key=lambda p: p.views, default=None)

    if hot is None:
        hot = Post.objects.select_related("author").order_by("-views").first()

    cache_map = {}
    def ser(p):
        if p.pk not in cache_map:
            cache_map[p.pk] = PostSerializer(p).data
        return cache_map[p.pk]

    data = {
        "hot_post": ser(hot) if hot else None,
        "trend_posts": [ser(p) for p in trend],
        "the_feed": [ser(p) for p in feed],
        "categories": [
            {
                "name": category.name,
                "full_url": category.get_full_url(),
                "absolute_url": category.get_absolute_url(),
            }
            for category in Category.objects.order_by("-pk")
        ],
    }

    cache.set("landing", data, timeout=10800)
