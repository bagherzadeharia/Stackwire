import random
from faker import Faker
from django.core.management.base import BaseCommand

class Command(BaseCommand):
    help = 'Create fake content for testing'

    def __init__(self, *args, **kwargs):
        super(Command, self).__init__(*args, **kwargs)
        self.faker = Faker()

    def handle(self, *args, **kwargs):
        pass