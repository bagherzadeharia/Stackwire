from rest_framework.serializers import ModelSerializer
from django.contrib.humanize.templatetags.humanize import naturaltime

from blog.models import (
    Tag,
    Post,
    Comment,
    Category,
)

class CategorySerializer(ModelSerializer):
    class Meta:
        model = Category
        fields = ["id", "name", "slug"]

class TagSerializer(ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "name", "slug"]

class PostSerializer(ModelSerializer):
    class Meta:
        model = Post
        fields = ['title', 'content', 'image', 'category', 'tags', 'is_published']

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['post_snippet'] = instance.get_post_snippet()
        representation['created_at'] = instance.created_at.strftime("%b %d, %Y")
        representation['updated_at'] = instance.updated_at.strftime("%b %d, %Y")
        photo = instance.author.profile_photo
        request = self.context.get('request')
        representation['author_info'] = {
            'full_name': instance.author.full_name,
            'username': instance.author.username,
            'profile_photo': (
                request.build_absolute_uri(photo.url) if request else photo.url
            ),
        }
        representation['category'] = [
            {
                'name': category.name,
                'full_url': category.get_full_url(),
                'absolute_url': category.get_absolute_url()
            }
            for category in instance.category.all()
        ]
        representation['tags'] = [
            {
                'name': tag.name,
                'full_url': tag.get_full_url(),
                'absolute_url': tag.get_absolute_url()
            }
            for tag in instance.tags.all()
        ]
        representation['full_url'] = instance.get_full_url()
        representation['absolute_url'] = instance.get_absolute_url()
        representation['reading_time'] = instance.get_reading_time()
        return representation

class CommentSerializer(ModelSerializer):
    class Meta:
        model = Comment
        fields = ['user', 'content', 'approved']
        read_only_fields = ["user", "approved"]
