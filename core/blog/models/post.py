from django.db import models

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

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = 'Post'
        verbose_name_plural = 'Posts'

    def __str__(self):
        return self.title
