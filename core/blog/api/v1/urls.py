from django.urls import path
from blog.api.v1.views import (
    CategoryListAPIView,
    CategoryPostListView,
    TagPostListView,
    TagListAPIView,
    AuthorPostsView,
    PostViewSet,
    CommentAPIView
)
from rest_framework.routers import SimpleRouter

router = SimpleRouter()

router.register(r'posts', PostViewSet, basename='posts')

app_name = 'api-v1'

urlpatterns = [
    *router.urls,
    path('tags/', TagListAPIView.as_view(), name='tags'),
    path('tag/<str:slug>', TagPostListView.as_view(), name='tag'),
    path('categories/', CategoryListAPIView.as_view(), name='categories'),
    path('author/<str:username>', AuthorPostsView.as_view(), name='author'),
    path('comment/<str:postSlug>', CommentAPIView.as_view(), name='comment'),
    path('category/<str:slug>', CategoryPostListView.as_view(), name='category'),
]
