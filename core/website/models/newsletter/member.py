from django.db import models

class Member(models.Model):
    email = models.EmailField(null=False, blank=False, max_length=255)
    
    class Meta:
        verbose_name = 'member'
        verbose_name_plural = 'members'
