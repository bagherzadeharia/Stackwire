import random
from faker import Faker
from django.core.management.base import BaseCommand

from blog.models import (
    Tag,
    Post,
    Comment,
    Category,
)
from accounts.models import User

class Command(BaseCommand):
    help = 'Create fake content for testing'

    def __init__(self, *args, **kwargs):
        super(Command, self).__init__(*args, **kwargs)
        self.faker = Faker()

    def handle(self, *args, **kwargs):
        for i in range(10):
            Category.objects.create(
                name=self.faker.english_word
            )
            Tag.objects.create(
                name=self.faker.english_word
            )

        user = User.objects.create(
            full_name=self.faker.full_name,
            email=self.faker.email,
            password="Test@Pas2word",
        )

        for i in range(20):
            Post.objects.create(
                title=self.faker.sentence,
                content=self.faker.text,
                author__pk=random.randint(1,10)
            )

        for i in range(40):
            Comment.objects.create(
                content=self.faker.sentence,
                user__id=user.id,
                post__pk=random.randint(1,20)
            )
