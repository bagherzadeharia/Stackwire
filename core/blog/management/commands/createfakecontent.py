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
        super().__init__(*args, **kwargs)
        self.faker = Faker()

    def handle(self, *args, **kwargs):
        categories = [
            Category.objects.get_or_create(name=name)[0]
            for name in {self.faker.unique.word() for _ in range(5)}
        ]
        tags = [
            Tag.objects.get_or_create(name=name)[0]
            for name in {self.faker.unique.word() for _ in range(8)}
        ]

        users = [
            User.objects.create_user(
                full_name=self.faker.name(),
                email=self.faker.unique.email(),
                password="Test@Pas2word",
                is_active=random.choice([True, False]),
            )
            for _ in range(5)
        ]

        # Posts
        posts = []
        for _ in range(20):
            post = Post.objects.create(
                title=self.faker.sentence(),
                content=self.faker.text(),
                author=random.choice(users),
                is_published=True,
            )
            post.category.set(random.sample(categories, k=random.randint(1, 2)))
            post.tags.set(random.sample(tags, k=random.randint(1, 3)))
            posts.append(post)

        for _ in range(40):
            Comment.objects.create(
                content=self.faker.sentence(),
                user=random.choice(users),
                post=random.choice(posts),
                approved=random.choice([True, False]),
            )

        self.stdout.write(self.style.SUCCESS('Created Fake Content'))
