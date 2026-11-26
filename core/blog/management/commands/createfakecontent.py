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

FAKE_POST_CONTENT = """In the evolving landscape of digital innovation, technology continues to reshape the way we interact with the world. Software engineering has become a fundamental pillar of modern infrastructure, enabling businesses to automate complex processes and deliver scalable solutions. From cloud computing to distributed architectures, developers are constantly exploring new approaches to building reliable applications. Modern programming languages provide powerful abstractions that simplify development while maintaining performance. Artificial intelligence introduces new possibilities for intelligent automation and data-driven decision-making. Meanwhile, cybersecurity remains an essential consideration in every stage of software development. The integration of modern frameworks and development tools has accelerated the software delivery lifecycle. As digital ecosystems expand, interoperability and maintainability become increasingly important. Ultimately, innovation depends on the ability to transform complex technical challenges into practical solutions.

Artificial intelligence is transforming the technological ecosystem through advanced algorithms and computational intelligence. Machine learning models can analyze enormous datasets, identify hidden patterns, and generate meaningful predictions. Neural networks have significantly improved capabilities in image recognition, natural language processing, and intelligent automation. Large language models are introducing entirely new ways of interacting with digital systems. Data engineering plays a critical role in preparing reliable information for these intelligent applications. Meanwhile, cloud-based infrastructure provides the computational resources required to train and deploy sophisticated models. Responsible AI development requires transparency, privacy protection, and continuous evaluation. Organizations are increasingly integrating intelligent systems into their existing workflows. These advancements are creating opportunities across healthcare, finance, education, and software development. The future of artificial intelligence will depend on balancing technological progress with responsible innovation.

Cloud computing has fundamentally changed how modern applications are developed, deployed, and maintained. Containerization technologies allow developers to package applications with their dependencies into portable environments. Orchestration platforms simplify infrastructure management by automating deployment, scaling, and service recovery. Microservice architectures enable independent development and deployment of individual application components. Continuous integration and continuous delivery pipelines help engineering teams maintain consistent software quality. However, increased connectivity also introduces new security challenges and potential vulnerabilities. Authentication, authorization, encryption, and network monitoring are essential components of secure infrastructure. DevOps practices encourage collaboration between development and operations teams. Observability tools provide valuable insights into application performance and system reliability. Building resilient digital infrastructure requires a combination of thoughtful architecture, automation, and continuous improvement."""

class Command(BaseCommand):
    help = 'Create fake content for testing'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.faker = Faker()

    def handle(self, *args, **kwargs):
        categories = list(Category.objects.all())

        if len(categories) < 5:
            categories.extend(
                Category.objects.get_or_create(name=self.faker.unique.word())[0]
                for _ in range(5 - len(categories))
            )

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

        posts = []

        for _ in range(20):
            post = Post.objects.create(
                title=self.faker.sentence(),
                content=FAKE_POST_CONTENT,
                author=random.choice(users),
                is_published=True,
            )
            post.category.set(random.sample(categories, k=1))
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
