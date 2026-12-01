from django.core.cache import cache
from django.dispatch import receiver
from django.db import models, transaction
from django.db.models.signals import pre_save, pre_delete

class Comment(models.Model):
    post = models.ForeignKey('blog.post', on_delete=models.CASCADE, related_name='comments')
    user = models.ForeignKey('accounts.User', on_delete=models.CASCADE, related_name='comments')
    content = models.TextField()
    approved = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Comment'
        verbose_name_plural = 'Comments'

    def __str__(self):
        return f"Comment by {self.user.full_name} on {self.post}"

@receiver([pre_save, pre_delete], sender=Comment)
def post_comment_cache(sender, instance, **kwargs):
    slug = instance.post.slug

    if hasattr(cache, "delete_pattern"):
        transaction.on_commit(lambda: cache.delete_pattern(f"posts:single:{slug}:*"))
    else:
        transaction.on_commit(lambda: cache.clear())