from rest_framework import serializers

class NewsletterSignUpSerializer(serializers.Serializer):
    email = serializers.EmailField()

    def validated_data(self):
        return super().validated_data
