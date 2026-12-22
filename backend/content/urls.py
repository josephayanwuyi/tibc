from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminAnnouncementViewSet,
    AdminContactMessageViewSet,
    AdminDashboardStatsView,
    AdminGivingAccountViewSet,
    AdminPastorViewSet,
    AdminServiceScheduleViewSet,
    AdminSiteContentView,
    AdminUploadImageView,
    HomepageSummaryView,
    PublicAnnouncementViewSet,
    PublicContactCreateView,
    PublicSiteContentView,
)

public_announcement_router = DefaultRouter()
public_announcement_router.register("", PublicAnnouncementViewSet, basename="public-announcements")

admin_router = DefaultRouter()
admin_router.register("schedules", AdminServiceScheduleViewSet, basename="admin-schedules")
admin_router.register("pastors", AdminPastorViewSet, basename="admin-pastors")
admin_router.register("giving-accounts", AdminGivingAccountViewSet, basename="admin-giving")
admin_router.register("announcements", AdminAnnouncementViewSet, basename="admin-announcements")
admin_router.register("messages", AdminContactMessageViewSet, basename="admin-messages")

public_urlpatterns = [
    path("homepage/", HomepageSummaryView.as_view(), name="homepage-summary"),
    path("site-content/", PublicSiteContentView.as_view(), name="public-site-content"),
    path("announcements/", include(public_announcement_router.urls)),
    path("contact/", PublicContactCreateView.as_view(), name="public-contact"),
]

admin_urlpatterns = [
    path("dashboard/", AdminDashboardStatsView.as_view(), name="admin-dashboard"),
    path("site-content/", AdminSiteContentView.as_view(), name="admin-site-content"),
    path("upload-image/", AdminUploadImageView.as_view(), name="admin-upload-image"),
    path("", include(admin_router.urls)),
]
