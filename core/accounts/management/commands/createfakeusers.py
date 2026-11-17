import random
from faker import Faker
from django.core.management.base import BaseCommand

from accounts.models import User

class Command(BaseCommand):
    help = 'Create fake users for testing'

    def __init__(self, *args, **kwargs):
        super(Command, self).__init__(*args, **kwargs)
        self.faker = Faker()

    def handle(self, *args, **options):
        for i in range(10):
            User.objects.create_user(
                full_name=self.faker.name(),
                email=self.faker.email(),
                password="Test@Pas2word",
                is_verified=random.choice([True, False]),
            )

        self.stdout.write(self.style.SUCCESS('Created 10 Fake Users'))