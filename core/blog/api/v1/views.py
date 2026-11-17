from django.shortcuts import get_object_or_404
from rest_framework.response import Response
from rest_framework.viewsets import ModelViewSet
from django_filters.rest_framework import DjangoFilterBackend

from blog.models.post import Post
from blog.api.v1.serializers import PostSerializer

class PostViewSet(ModelViewSet):
    serializer_class = PostSerializer

    filter_backends = [DjangoFilterBackend]
    ordering_fields = ['updated_date']
    filterset_fields = ['title', 'category__name']

    def get_queryset(self):
        return Post.objects.filter(is_published=True)

    def list(self, request, *args, **kwargs):
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def retrieve(self, request, *args, **kwargs):
        instance = get_object_or_404(self.get_queryset(), pk=kwargs.get('pk'))
        serializer = self.get_serializer(instance)
        return Response(serializer.data)