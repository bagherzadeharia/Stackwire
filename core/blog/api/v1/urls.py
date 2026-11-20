from django.urls import path
from rest_framework.routers import SimpleRouter
from blog.api.v1.views import CategoryPostListView, TagPostListView

from blog.api.v1.views import PostViewSet

router = SimpleRouter()

router.register(r'posts', PostViewSet, basename='posts')

app_name = 'api-v1'

urlpatterns = [
    *router.urls,
    path('category/<str:slug>', CategoryPostListView.as_view(), name='category'),
    path('tag/<str:slug>', TagPostListView.as_view(), name='tag'),
]
