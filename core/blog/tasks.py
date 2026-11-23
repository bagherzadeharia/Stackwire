from celery import shared_task
from django.utils.timezone import (
    timedelta,
    now,
)

from blog.models import Comment

@shared_task
def delete_comments():
    cutoff = now() - timedelta(days=5)
    Comment.objects.filter(
        approved=False,
        created_at__lt=cutoff,
    ).delete()
