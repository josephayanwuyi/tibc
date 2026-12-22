from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path

from content.urls import admin_urlpatterns as content_admin_urls
from content.urls import public_urlpatterns as content_public_urls
from events.urls import admin_router as event_admin_router
from sermons.urls import admin_router as sermon_admin_router


def health_check(_request):
    return JsonResponse({"status": "ok", "cloudinary_enabled": settings.CLOUDINARY_ENABLED})


urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    # Auth
    path("api/auth/", include("accounts.urls")),
    # Public APIs
    path("api/", include(content_public_urls)),
    path("api/sermons/", include("sermons.urls")),
    path("api/events/", include("events.urls")),
    # Protected Admin APIs
    path("api/admin/sermons/", include(sermon_admin_router.urls)),
    path("api/admin/events/", include(event_admin_router.urls)),
    path("api/admin/", include(content_admin_urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
