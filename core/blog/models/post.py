import math
from urllib.parse import quote

from django.urls import reverse
from django.conf import settings
from django.core.cache import cache
from django.dispatch import receiver
from django.utils.text import slugify
from django.db import models, transaction
from django.db.models.signals import post_save, post_delete

class Post(models.Model):
    title = models.CharField(max_length=200)
    content = models.TextField()
    author = models.ForeignKey('accounts.User', on_delete=models.DO_NOTHING, related_name='posts')
    is_published = models.BooleanField(default=True)
    image = models.ImageField(upload_to='blog/', default='blog/default-post-image.jpg', blank=True, null=True)

    views = models.PositiveIntegerField(default=0)
    # likes = models.PositiveIntegerField(default=0)

    category = models.ManyToManyField('blog.Category', related_name='posts')
    tags = models.ManyToManyField('blog.Tag', related_name='posts')

    slug = models.SlugField(max_length=250, unique=True, blank=True, allow_unicode=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Post'
        verbose_name_plural = 'Posts'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)

        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse("blog:api-v1:posts-detail", kwargs={"slug": self.slug})

    def get_full_url(self):
        return f"{settings.FRONTEND_URL}/posts/{quote(self.slug, safe='')}"

    def get_reading_time(self):
        averageWRPM = 233
        wordCount = len(self.content.split(" "))
        return math.ceil(wordCount / averageWRPM)

    def get_post_snippet(self):
        return self.content[:100]

    def __str__(self):
        return self.title

@receiver([post_save, post_delete], sender=Post)
def posts_list_cache(sender, instance, **kwargs):
    def invalidate_cache_patterns():
        if hasattr(cache, "delete_pattern"):
            cache.delete_pattern("posts:list:*")
        else:
            cache.delete("landing")

    transaction.on_commit(invalidate_cache_patterns)

    for cat in instance.category.all():
        def invalidate_category_cache(slug=cat.slug):
            if hasattr(cache, "delete_pattern"):
                cache.delete_pattern(f"posts:category:{slug}:*")
        transaction.on_commit(invalidate_category_cache)

    for tag in instance.tags.all():
        def invalidate_tag_cache(slug=tag.slug):
            if hasattr(cache, "delete_pattern"):
                cache.delete_pattern(f"posts:tag:{slug}:*")
        transaction.on_commit(invalidate_tag_cache)

    transaction.on_commit(lambda: cache.delete("landing"))
