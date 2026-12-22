from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import AdminEventViewSet, AdminRSVPViewSet, PublicEventViewSet

public_router = DefaultRouter()
public_router.register("", PublicEventViewSet, basename="public-events")

admin_router = DefaultRouter()
admin_router.register("rsvps", AdminRSVPViewSet, basename="admin-rsvps")
admin_router.register("", AdminEventViewSet, basename="admin-events")

urlpatterns = [
    path("", include(public_router.urls)),
]
