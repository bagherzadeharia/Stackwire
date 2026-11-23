from django.http import Http404
from django.core.cache import cache
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.viewsets import ModelViewSet
from rest_framework.generics import GenericAPIView
from django_filters.rest_framework import DjangoFilterBackend

from blog.models import Post, Category, Tag
from blog.api.v1.serializers import PostSerializer
from blog.api.v1.pagination import PostResultPagination

class PostViewSet(ModelViewSet):
    serializer_class = PostSerializer
    pagination_class = PostResultPagination

    filter_backends = [DjangoFilterBackend]
    ordering_fields = ['updated_date']
    filterset_fields = ['title', 'category__name']
    search_fields = ["title", "author__full_name", "content", "category__name", "tags__name"]

    lookup_field = 'slug'

    def get_queryset(self):
        return Post.objects.filter(is_published=True).order_by('-updated_at')

    def list(self, request, *args, **kwargs):
        key = f"posts:list:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            queryset = self.get_queryset()
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                data = self.get_paginated_response(serializer.data).data
                cache.set(key, data, timeout=10800)
            else:
                data = self.get_serializer(queryset, many=True).data
                cache.set(key, data, timeout=10800)

        return Response(data)

    def retrieve(self, request, *args, **kwargs):
        try:
            instance = get_object_or_404(
                self.get_queryset(),
                slug=kwargs.get('slug')
            )
        except Http404:
            return Response({'error': 'Post not found'}, status=404)

        serializer = self.get_serializer(instance)
        return Response(serializer.data)

class CategoryPostListView(GenericAPIView):
    serializer_class = PostSerializer
    pagination_class = PostResultPagination

    def get_queryset(self, slug=None):
        slug = slug or self.kwargs.get('slug')
        return Post.objects.filter(
            is_published=True,
            category__slug=slug
        ).order_by('-updated_at')

    def get(self, request, *args, **kwargs):
        try:
            slug = kwargs.get('slug')
            get_object_or_404(Category, slug=slug)
        except Http404:
            return Response({'error': 'Category not found'}, status=404)

        key = f"posts:category:{slug}:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            queryset = self.get_queryset(slug=slug)
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                paginatedResponse = self.get_paginated_response(serializer.data).data
                cache.set(key, paginatedResponse, timeout=10800)
                return Response(paginatedResponse)

            serializer = self.get_serializer(queryset, many=True)
            cache.set(key, serializer.data, timeout=10800)
            return Response(serializer.data)

        return Response(data)

class TagPostListView(GenericAPIView):
    serializer_class = PostSerializer
    pagination_class = PostResultPagination

    def get_queryset(self, slug=None):
        slug = slug or self.kwargs.get('slug')
        return Post.objects.filter(
            is_published=True,
            tags__slug=slug
        ).order_by('-updated_at')

    def get(self, request, *args, **kwargs):
        try:
            slug = kwargs.get('slug')
            get_object_or_404(Tag, slug=slug)
        except Http404:
            return Response({'error': 'Tag not found'}, status=404)

        key = f"posts:tag:{slug}:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            queryset = self.get_queryset(slug)
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                paginatedResponse = self.get_paginated_response(serializer.data).data
                cache.set(key, paginatedResponse, timeout=10800)
                return Response(paginatedResponse)

            serializer = self.get_serializer(queryset, many=True)
            cache.set(key, serializer.data, timeout=10800)
            return Response(serializer.data)

        return Response(data)
