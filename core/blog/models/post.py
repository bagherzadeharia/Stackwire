from django.db import models

class Post(models.Model):
    title = models.CharField(max_length=200)
    content = models.TextField()
    author = models.ForeignKey('accounts.User', on_delete=models.DO_NOTHING, related_name='posts')
    is_published = models.BooleanField(default=True)
    image = models.ImageField(upload_to='blog/posts/images/', blank=True, null=True)
    # likes = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title