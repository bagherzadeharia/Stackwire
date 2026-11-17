from django.db import models

class Tag(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)

    class Meta:
        verbose_name = 'Tag'
        verbose_name_plural = 'Tags'

    def save(self, *args, **kwargs):
        self.slug = self.name.lower().replace(" ", "-")
        super(Tag, self).save(*args, **kwargs)

    def __str__(self):
        return self.name
