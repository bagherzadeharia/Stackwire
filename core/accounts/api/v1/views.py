from django.http import Http404
from accounts.models import User
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import IsAuthenticated
from accounts.api.v1.serializers import UserSerializer

class UserProfileView(GenericAPIView):
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated]

    def get(self, request, username):
        try:
            user = get_object_or_404(User, username=username)
        except Http404:
            return Response({'error': 'User not found'}, status=404)

        serializer = self.serializer_class(user)
        return Response(serializer.data, status=200)
        