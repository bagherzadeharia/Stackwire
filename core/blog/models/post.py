import math

from django.db import models
from django.urls import reverse
from django.utils.text import slugify

class Post(models.Model):
    title = models.CharField(max_length=200)
    content = models.TextField()
    author = models.ForeignKey('accounts.User', on_delete=models.DO_NOTHING, related_name='posts')
    is_published = models.BooleanField(default=True)
    image = models.ImageField(upload_to='blog/posts/images/', blank=True, null=True)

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
        return reverse(
            'blog:api-v1:posts-detail',
            kwargs={
                'slug': self.slug,
            }
        )

    def get_reading_time(self):
        averageWRPM = 233
        wordCount = len(self.content.split(" "))
        return math.ceil(wordCount / averageWRPM)

    def __str__(self):
        return self.title
