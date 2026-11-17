from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=100)
    slug = models.SlugField(unique=True)

    class Meta:
        verbose_name = 'Category'
        verbose_name_plural = 'Categories'

    def save(self, *args, **kwargs):
        self.slug = self.name.lower().replace(" ", "-")
        super(Category, self).save(*args, **kwargs)

    def __str__(self):
        return self.name
