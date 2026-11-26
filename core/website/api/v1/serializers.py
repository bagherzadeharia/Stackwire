from rest_framework import serializers

from website.models import Message


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ('id', 'full_name', 'email', 'subject', 'content', 'created_at')
        read_only_fields = ('id', 'created_at')


class NewsletterSignUpSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validated_data(self):
        return super().validated_data
