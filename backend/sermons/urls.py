from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdminSermonViewSet, PublicSermonViewSet

public_router = DefaultRouter()
public_router.register("", PublicSermonViewSet, basename="public-sermons")

admin_router = DefaultRouter()
admin_router.register("", AdminSermonViewSet, basename="admin-sermons")

urlpatterns = [
    path("", include(public_router.urls)),
]
