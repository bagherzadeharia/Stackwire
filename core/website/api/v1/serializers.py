from rest_framework import serializers

class NewsletterSignUpSerializer(serializers.Serializer):
    email = serializers.EmailField(blank=False)

    def validated_data(self):
        return super().validated_data
