from django.conf import settings
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Sum
from django.utils import timezone
from rest_framework import mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from config.media_storage import upload_image
from config.permissions import IsAdminStaff
from events.models import Event, EventRSVP
from events.serializers import EventSerializer
from sermons.models import Sermon
from sermons.serializers import SermonSerializer
from .models import (
    Announcement,
    ContactMessage,
    GivingAccount,
    Pastor,
    ServiceSchedule,
    SiteSettings,
)
from .serializers import (
    AdminContactMessageSerializer,
    AnnouncementSerializer,
    ContactMessageSerializer,
    GivingAccountSerializer,
    PastorSerializer,
    ServiceScheduleSerializer,
    SiteSettingsSerializer,
)


class PublicSiteContentView(APIView):
    """Public aggregated site settings, schedules, pastors, and giving accounts."""

    permission_classes = [AllowAny]

    def get(self, request):
        site_settings = SiteSettings.get_solo()
        schedules = ServiceSchedule.objects.filter(is_active=True)
        pastors = Pastor.objects.filter(is_active=True)
        giving_accounts = GivingAccount.objects.filter(is_active=True)
        return Response(
            {
                "site_settings": SiteSettingsSerializer(site_settings).data,
                "service_schedules": ServiceScheduleSerializer(schedules, many=True).data,
                "pastors": PastorSerializer(pastors, many=True, context={"request": request}).data,
                "giving_accounts": GivingAccountSerializer(giving_accounts, many=True).data,
            }
        )


class HomepageSummaryView(APIView):
    """Single public endpoint returning all dynamic sections for the Homepage."""

    permission_classes = [AllowAny]

    def get(self, request):
        site_settings = SiteSettings.get_solo()
        schedules = ServiceSchedule.objects.filter(is_active=True, show_on_home=True)[:3]
        featured_sermon = (
            Sermon.objects.filter(is_published=True, is_featured=True).first()
            or Sermon.objects.filter(is_published=True).first()
        )
        recent_qs = Sermon.objects.filter(is_published=True)
        if featured_sermon:
            recent_qs = recent_qs.exclude(pk=featured_sermon.pk)
        recent_sermons = recent_qs[:2]

        upcoming_events = Event.objects.filter(is_published=True).order_by("event_date")[:3]
        announcements = Announcement.objects.filter(is_published=True)[:4]

        return Response(
            {
                "site_settings": SiteSettingsSerializer(site_settings).data,
                "service_schedules": ServiceScheduleSerializer(schedules, many=True).data,
                "featured_sermon": (
                    SermonSerializer(featured_sermon, context={"request": request}).data
                    if featured_sermon
                    else None
                ),
                "recent_sermons": SermonSerializer(
                    recent_sermons, many=True, context={"request": request}
                ).data,
                "upcoming_events": EventSerializer(
                    upcoming_events, many=True, context={"request": request}
                ).data,
                "announcements": AnnouncementSerializer(announcements, many=True).data,
            }
        )


class PublicAnnouncementViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = AnnouncementSerializer
    permission_classes = [AllowAny]
    pagination_class = None

    def get_queryset(self):
        return Announcement.objects.filter(is_published=True)


class PublicContactCreateView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ContactMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        msg = serializer.save()
        return Response(
            {
                "detail": "Thank you for reaching out. Our parish team has received your message.",
                "id": msg.id,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminSiteContentView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        site_settings = SiteSettings.get_solo()
        schedules = ServiceSchedule.objects.all()
        pastors = Pastor.objects.all()
        giving_accounts = GivingAccount.objects.all()
        return Response(
            {
                "site_settings": SiteSettingsSerializer(site_settings).data,
                "service_schedules": ServiceScheduleSerializer(schedules, many=True).data,
                "pastors": PastorSerializer(pastors, many=True, context={"request": request}).data,
                "giving_accounts": GivingAccountSerializer(giving_accounts, many=True).data,
            }
        )

    def patch(self, request):
        site_settings = SiteSettings.get_solo()
        serializer = SiteSettingsSerializer(site_settings, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)

    def put(self, request):
        return self.patch(request)


class AdminServiceScheduleViewSet(viewsets.ModelViewSet):
    queryset = ServiceSchedule.objects.all()
    serializer_class = ServiceScheduleSerializer
    permission_classes = [IsAdminStaff]
    pagination_class = None


class AdminPastorViewSet(viewsets.ModelViewSet):
    queryset = Pastor.objects.all()
    serializer_class = PastorSerializer
    permission_classes = [IsAdminStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    pagination_class = None


class AdminGivingAccountViewSet(viewsets.ModelViewSet):
    queryset = GivingAccount.objects.all()
    serializer_class = GivingAccountSerializer
    permission_classes = [IsAdminStaff]
    pagination_class = None


class AdminAnnouncementViewSet(viewsets.ModelViewSet):
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    permission_classes = [IsAdminStaff]
    pagination_class = None

    @action(detail=True, methods=["post"], url_path="toggle-publish")
    def toggle_publish(self, request, pk=None):
        announcement = self.get_object()
        announcement.is_published = not announcement.is_published
        announcement.save(update_fields=["is_published", "updated_at"])
        return Response(self.get_serializer(announcement).data, status=status.HTTP_200_OK)


class AdminContactMessageViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    mixins.DestroyModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = AdminContactMessageSerializer
    permission_classes = [IsAdminStaff]
    pagination_class = None

    def get_queryset(self):
        qs = ContactMessage.objects.all()
        filter_mode = (self.request.query_params.get("status") or "").strip().lower()
        if filter_mode == "unread":
            qs = qs.filter(is_read=False)
        elif filter_mode == "read":
            qs = qs.filter(is_read=True)
        return qs

    @action(detail=True, methods=["post"], url_path="mark-read")
    def mark_read(self, request, pk=None):
        msg = self.get_object()
        msg.is_read = True
        msg.save(update_fields=["is_read"])
        return Response(self.get_serializer(msg).data, status=status.HTTP_200_OK)


class AdminDashboardStatsView(APIView):
    permission_classes = [IsAdminStaff]

    def get(self, request):
        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        total_sermons = Sermon.objects.count()
        published_sermons = Sermon.objects.filter(is_published=True).count()
        sermons_this_month = Sermon.objects.filter(created_at__gte=month_start).count()

        upcoming_events_qs = Event.objects.filter(is_published=True)
        upcoming_events_count = upcoming_events_qs.count()
        total_rsvps = EventRSVP.objects.aggregate(total=Sum("guests_count"))["total"] or 0

        published_announcements = Announcement.objects.filter(is_published=True).count()
        total_messages = ContactMessage.objects.count()
        unread_messages = ContactMessage.objects.filter(is_read=False).count()

        recent_sermons = Sermon.objects.all()[:5]
        recent_events = Event.objects.all()[:5]
        recent_messages = ContactMessage.objects.all()[:5]
        active_announcements = Announcement.objects.all()[:5]

        return Response(
            {
                "stats": {
                    "total_sermons": total_sermons,
                    "published_sermons": published_sermons,
                    "sermons_this_month": sermons_this_month,
                    "upcoming_events": upcoming_events_count,
                    "total_rsvps": int(total_rsvps),
                    "published_announcements": published_announcements,
                    "total_messages": total_messages,
                    "unread_messages": unread_messages,
                    "cloudinary_configured": settings.CLOUDINARY_ENABLED,
                },
                "recent_sermons": SermonSerializer(
                    recent_sermons, many=True, context={"request": request}
                ).data,
                "recent_events": EventSerializer(
                    recent_events, many=True, context={"request": request}
                ).data,
                "recent_messages": AdminContactMessageSerializer(recent_messages, many=True).data,
                "active_announcements": AnnouncementSerializer(active_announcements, many=True).data,
            }
        )


class AdminUploadImageView(APIView):
    permission_classes = [IsAdminStaff]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        uploaded_file = request.FILES.get("image") or request.FILES.get("file")
        if not uploaded_file:
            return Response(
                {"detail": "No image file provided."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        subfolder = (request.data.get("folder") or "events").strip().strip("/")
        if subfolder not in {"events", "sermons", "pastors", "uploads"}:
            subfolder = "uploads"
        try:
            url, public_id = upload_image(uploaded_file, subfolder=subfolder, request=request)
        except DjangoValidationError as exc:
            return Response({"detail": exc.messages[0]}, status=status.HTTP_400_BAD_REQUEST)
        return Response(
            {
                "image_url": url,
                "public_id": public_id,
                "storage": "cloudinary" if settings.CLOUDINARY_ENABLED else "local",
            },
            status=status.HTTP_201_CREATED,
        )
