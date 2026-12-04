from django.urls import reverse
from django.http import Http404
from rest_framework import status
from django.core.cache import cache
from rest_framework.generics import (
    ListAPIView,
    GenericAPIView,
)
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from rest_framework.filters import SearchFilter
from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ReadOnlyModelViewSet
from django_filters.rest_framework import DjangoFilterBackend
from django.contrib.humanize.templatetags.humanize import naturaltime

from blog.models import (
    Tag,
    Post,
    Comment,
    Category,
)
from accounts.models import User
from blog.api.v1.serializers import (
    TagSerializer,
    PostSerializer,
    CommentSerializer,
    CategorySerializer,
)
from blog.api.v1.pagination import PostResultPagination

class PostViewSet(ReadOnlyModelViewSet):
    serializer_class = PostSerializer
    pagination_class = PostResultPagination

    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = {
        "category": [
            "exact",
        ],
        "author": [
            "exact",
        ],
    }
    ordering_fields = ["-created_at"]
    search_fields = ["title", "author__full_name", "content", "category__name", "tags__name"]

    lookup_field = 'slug'

    def get_queryset(self):
        posts = Post.objects.filter(is_published=True)

        sort = self.request.query_params.get("sort")
        sort_map = {
            "oldest": "created_at",
            "newest": "-created_at",
            "popular": "-views",
        }

        if sort in sort_map:
            posts = posts.order_by(sort_map[sort])

        return posts

    def list(self, request, *args, **kwargs):
        key = f"posts:list:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            queryset = self.filter_queryset(self.get_queryset())
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                data = self.get_paginated_response(serializer.data).data
                cache.set(key, data, timeout=(4 * 3600))
            else:
                data = self.get_serializer(queryset, many=True).data
                cache.set(key, data, timeout=(4 * 3600))

        return Response(data)

    def retrieve(self, request, *args, **kwargs):        
        key = f"posts:single:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            try:
                instance = get_object_or_404(
                    self.get_queryset(),
                    slug=kwargs.get('slug')
                )
            except Http404:
                return Response({'error': 'Post not found'}, status=404)

            comments = Comment.objects.filter(
                post_id=instance.id,
                approved=True
            )

            data = self.get_serializer(instance).data

            photo = instance.author.profile_photo
            data['author_info'] = {
                'full_name': instance.author.full_name,
                'username': instance.author.username,
                'profile_photo': (
                    request.build_absolute_uri(photo.url) if request else photo.url
                ),
                'bio': instance.author.bio,
                'author_page': request.build_absolute_uri(f'/blog/api/v1/author/{instance.author.username}'),
            }
            
            data['comments'] = [
                {
                    'user_full_name': comment.user.full_name,
                    'content': comment.content,
                    'created_at': naturaltime(comment.created_at),
                }
                for comment in comments
            ]

            data['comment_submit_absolute_url'] = reverse(
                "blog:api-v1:comment",
                kwargs={"postSlug": instance.slug},
            )
            data['comment_submit_absolute_uri'] = request.build_absolute_uri(
                reverse(
                    "blog:api-v1:comment",
                    kwargs={"postSlug": instance.slug},
                )
            )
            
            cache.set(key, data, timeout=(24 * 3600))

        return Response(data)


class CategoryListAPIView(ListAPIView):
    queryset = Category.objects.order_by("name")
    serializer_class = CategorySerializer


class TagListAPIView(ListAPIView):
    queryset = Tag.objects.order_by("name")
    serializer_class = TagSerializer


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
        slug = kwargs.get('slug')
        key = f"posts:category:{slug}:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            try:
                get_object_or_404(Category, slug=slug)
            except Http404:
                return Response({'error': 'Category not found'}, status=404)

            queryset = self.get_queryset(slug=slug)
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                paginatedResponse = self.get_paginated_response(serializer.data).data
                cache.set(key, paginatedResponse, timeout=(8 * 3600))
                return Response(paginatedResponse)

            serializer = self.get_serializer(queryset, many=True)
            cache.set(key, serializer.data, timeout=(8 * 3600))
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
        slug = kwargs.get('slug')
        key = f"posts:tag:{slug}:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            try:
                get_object_or_404(Tag, slug=slug)
            except Http404:
                return Response({'error': 'Tag not found'}, status=404)

            queryset = self.get_queryset(slug)
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                paginatedResponse = self.get_paginated_response(serializer.data).data
                cache.set(key, paginatedResponse, timeout=(8 * 3600))
                return Response(paginatedResponse)

            serializer = self.get_serializer(queryset, many=True)
            cache.set(key, serializer.data, timeout=(8 * 3600))
            return Response(serializer.data)

        return Response(data)

class CommentAPIView(GenericAPIView):
    serializer_class = CommentSerializer
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):
        try:
            post = get_object_or_404(Post, slug=kwargs.get('postSlug'))
        except Http404:
            return Response({'error': 'Post not found'}, status=404)

        serializer = self.get_serializer(data=request.data)

        if not serializer.is_valid():
            return Response(
                {
                    'detail': str(serializer.errors),
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        else:
            serializer.save(user=request.user, post=post)

        return Response(
            {'detail': 'Comment Submitted and Sent for Review'},
            status=status.HTTP_201_CREATED,
        )

class AuthorPostsView(GenericAPIView):
    serializer_class = PostSerializer
    pagination_class = PostResultPagination

    def get_queryset(self, username=None):
        username = username or self.kwargs.get('username')
        return Post.objects.filter(
            is_published=True,
            author__username=username
        ).order_by('-updated_at')

    def get(self, request, *args, **kwargs):
        username = kwargs.get('username')
        key = f"posts:author:{username}:{request.get_full_path()}"
        data = cache.get(key)
        if data is None:
            try:
                user = get_object_or_404(User, username=username)
            except Http404:
                return Response({'error': 'Tag not found'}, status=404)

            queryset = self.get_queryset(username)
            page = self.paginate_queryset(queryset)
            if page is not None:
                serializer = self.get_serializer(page, many=True)
                paginatedResponse = self.get_paginated_response(serializer.data).data
                paginatedResponse['author_info'] = {
                    'full_name': user.full_name,
                    'username': username,
                    'profile_photo': (
                        request.build_absolute_uri(user.profile_photo.url) if request else user.profile_photo.url
                    ),
                    'bio': user.bio,
                }
                cache.set(key, paginatedResponse, timeout=(24 * 3600))
                return Response(paginatedResponse)

            serializer = self.get_serializer(queryset, many=True)
            cache.set(key, serializer.data, timeout=(24 * 3600))
            return Response(serializer.data)

        return Response(data)
