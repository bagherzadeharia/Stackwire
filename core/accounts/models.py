from django.db import models
from django.contrib.auth.models import (
    BaseUserManager,
    AbstractBaseUser,
    PermissionsMixin,
)
from django.utils.crypto import get_random_string

class UserManager(BaseUserManager):
    def create_username(self, length=12):
        username = get_random_string(length=length)

        while User.objects.filter(username=username).exists():
            username = get_random_string(length=length)

        return username

    def create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError('The email field MUST BE SET')

        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)

        if not user.username:
            user.username = self.create_username()

        user.set_password(password)
        user.save()
        return user

    def create_superuser(self, email, password, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('is_superuser', True)

        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')

        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')

        return self.create_user(email, password, **extra_fields)

class User(AbstractBaseUser, PermissionsMixin):
    full_name = models.CharField(max_length=150, default="New User")
    username = models.CharField(max_length=20, null=True, blank=True, unique=True)
    email = models.EmailField(null=True, blank=True, unique=True)
    profile_photo = models.ImageField(blank=True, null=True, upload_to='accounts/', default='accounts/default-profile-photo.jpg')
    bio = models.TextField(blank=True, null=True)

    created_date = models.DateTimeField(auto_now_add=True)

    is_staff = models.BooleanField(default=False)
    is_active = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    objects = UserManager()

    class Meta:
        verbose_name = 'User'
        verbose_name_plural = 'Users'

    def __str__(self):
        return f"{self.email}"
