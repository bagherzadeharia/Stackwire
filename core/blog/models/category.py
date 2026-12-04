from django.db import models
from django.urls import reverse
from django.conf import settings
from django.db import transaction
from urllib.parse import urlencode
from django.core.cache import cache
from django.dispatch import receiver
from django.utils.text import slugify
from django.db.models.signals import post_save, post_delete

class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)

        super().save(*args, **kwargs)

    def get_absolute_url(self):
        return reverse('blog:api-v1:category', kwargs={'slug': self.slug,})

    def get_full_url(self):
        query = urlencode({"category": self.slug})
        return f"{settings.FRONTEND_URL}/posts?{query}"

    def __str__(self):
        return self.name