from django.db import models
from django.core.cache import cache
from django.dispatch import receiver
from django.db import models, transaction
from django.db.models.signals import pre_save, post_save, post_delete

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


@receiver(pre_save, sender=Comment)
def track_comment_approved(sender, instance, **kwargs):
    if instance.pk:
        instance._was_approved = bool(
            Comment.objects.filter(pk=instance.pk)
            .values_list("approved", flat=True)
            .first()
        )
    else:
        instance._was_approved = False


@receiver([post_save, post_delete], sender=Comment)
def posts_list_cache(sender, instance, **kwargs):
    if not (instance.approved or getattr(instance, "_was_approved", False)):
        return

    slug = instance.post.slug
    transaction.on_commit(
        lambda: cache.delete_pattern(f"posts:single:{slug}:*")
    )