from django.core import exceptions
from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from accounts.models import User

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['username', 'email', 'full_name', 'bio', 'profile_photo']
    
    def to_representation(self, instance):
        representation = super().to_representation(instance)
        representation['created_date'] = instance.created_date.strftime("%b %d, %Y")
        return representation

class SimpleJWTSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        validated_data = super().validate(attrs)
        validated_data['email'] = self.user.email
        validated_data['user_id'] = self.user.id
        return validated_data

class UserSignUpSerializer(serializers.ModelSerializer):
    password1 = serializers.CharField(max_length=255, write_only=True)

    def validate(self, attrs):
        if attrs.get("password") != attrs.get("password1"):
            raise serializers.ValidationError({"detail": "Passwords do not match"})

        try:
            validate_password(attrs.get("password"))
        except exceptions.ValidationError as e:
            raise serializers.ValidationError({"password": list(e.messages)})

        return super().validate(attrs)

    def create(self, validated_data):
        validated_data.pop("password1")
        return User.objects.create_user(**validated_data)

    def to_representation(self, instance):
        return super().to_representation(instance)

    class Meta:
        model = User
        fields = ["email", "password", "password1"]
        extra_kwargs = {"password": {"write_only": True}}

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True)
    new_password_repeat = serializers.CharField(required=True)

    def validate(self, attrs):
        if attrs.get('new_password') != attrs.get('new_password_repeat'):
            raise serializers.ValidationError(
                {
                    'detail': 'New password doesn\'t match with its repetition',
                }
            )

        try:
            validate_password(attrs.get('new_password'))
        except exceptions.ValidationError as e:
            raise serializers.ValidationError(
                {
                    'new_password': list(e.messages),
                }
            )

        return super().validate(attrs)

class ForgetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField(required=True)

    def validate(self, attrs):
        try:
            email = attrs.get('email')
            userObject = User.objects.get(
                email=email
            )
        except User.DoesNotExist:
            raise serializers.ValidationError(
                {
                    'details': 'User does not exist',
                }
            )

        attrs['user'] = userObject
        attrs['email'] = email
        return super().validate(attrs)

class ForgetPasswordConfirmSerializer(serializers.Serializer):
    new_password = serializers.CharField(required=True, write_only=True)
    new_password_repeat = serializers.CharField(required=True, write_only=True)

    def validate(self, attrs):
        if attrs.get('new_password') != attrs.get('new_password_repeat'):
            raise serializers.ValidationError(
                {
                    'detail': 'New password doesn\'t match with its repetition',
                }
            )

        try:
            validate_password(attrs.get('new_password'))
        except exceptions.ValidationError as e:
            raise serializers.ValidationError(
                {
                    'new_password': list(e.messages),
                }
            )

        return super().validate(attrs)
