from rest_framework.serializers import ModelSerializer
from django.contrib.humanize.templatetags.humanize import naturaltime

from blog.models import Post, Comment

class PostSerializer(ModelSerializer):
    class Meta:
        model = Post
        fields = ['title', 'content', 'image', 'category', 'tags', 'is_published', 'created_at', 'updated_at']

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['created_at'] = naturaltime(instance.created_at)
        representation['updated_at'] = naturaltime(instance.updated_at)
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
        fields = ['user', 'content', 'approved', 'user']
