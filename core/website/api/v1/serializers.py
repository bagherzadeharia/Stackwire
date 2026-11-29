from rest_framework import serializers

from website.models import (
    Message,
    Member,
)

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ('id', 'full_name', 'email', 'subject', 'content', 'created_at')
        read_only_fields = ('id', 'created_at')


class NewsletterSignUpSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = ('email',)