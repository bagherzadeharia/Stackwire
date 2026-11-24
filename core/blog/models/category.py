from django.db import models
from django.urls import reverse
from django.conf import settings
from django.db import transaction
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
        return settings.SITE_URL.rstrip("/") + self.get_absolute_url()

    def __str__(self):
        return self.name


@receiver([post_save, post_delete], sender=Category)
def categories_cache(sender, **kwargs):
    transaction.on_commit(lambda: cache.delete("landing"))
