from django.urls import path
from blog.api.v1.views import (
    CategoryPostListView,
    TagPostListView,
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
    path('category/<str:slug>', CategoryPostListView.as_view(), name='category'),
    path('tag/<str:slug>', TagPostListView.as_view(), name='tag'),
    path('author/<str:username>', AuthorPostsView.as_view(), name='author'),
    path('comment/<str:postSlug>', CommentAPIView.as_view(), name='comment'),
]
