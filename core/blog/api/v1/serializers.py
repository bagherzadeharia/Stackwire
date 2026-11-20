from rest_framework.serializers import ModelSerializer

from blog.models import Post

class PostSerializer(ModelSerializer):
    class Meta:
        model = Post
        fields = ['title', 'content', 'image', 'author', 'category', 'tags', 'is_published', 'created_at', 'updated_at']

    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['author'] = instance.author.full_name
        representation['category'] = [
            {
                'name': category.name,
                'url': category.get_absolute_url()
            }
            for category in instance.category.all()
        ]
        representation['tags'] = [
            {
                'name': tag.name,
                'url': tag.get_absolute_url()
            }
            for tag in instance.tags.all()
        ]
        representation['url'] = instance.get_absolute_url()
        representation['reading_time'] = instance.get_reading_time()
        return representation