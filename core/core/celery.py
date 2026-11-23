import os
from celery import Celery
from django.utils.timezone import timedelta

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')

app = Celery('core')

app.config_from_object('django.conf:settings', namespace='CELERY')

app.autodiscover_tasks()

@app.on_after_configure.connect
def setup_periodic_tasks(sender: Celery, **kwargs):
    sender.setup_periodic_tasks(
        timedelta(minutes=30),
        sender.signature('website.tasks.landing_page_feed'),
        name='Preparing Landing Page Feed',
    )
