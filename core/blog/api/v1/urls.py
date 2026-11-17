from rest_framework.routers import DefaultRouter, SimpleRouter

from blog.api.v1.views import PostViewSet

router = SimpleRouter()

router.register(r'posts', PostViewSet, basename='posts')

app_name = 'api-v1'

urlpatterns = router.urls
