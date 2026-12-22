from datetime import timedelta

from django.db.models import Q
from django.http import HttpResponse
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.media_storage import delete_cloudinary_image
from config.permissions import IsAdminStaff
from .models import Event, EventRSVP
from .serializers import EventRSVPSerializer, EventSerializer


class PublicEventViewSet(viewsets.ReadOnlyModelViewSet):
    """Public read-only access to published events + public RSVP & ICS export."""

    serializer_class = EventSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        qs = Event.objects.filter(is_published=True)
        search = (self.request.query_params.get("search") or "").strip()
        category = (self.request.query_params.get("category") or "").strip()
        featured = (self.request.query_params.get("featured") or "").strip().lower()

        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(venue__icontains=search)
                | Q(address__icontains=search)
                | Q(description__icontains=search)
                | Q(category__icontains=search)
            )
        if category and category.lower() not in {"all", "all events"}:
            qs = qs.filter(category__iexact=category)
        if featured in {"1", "true", "yes"}:
            qs = qs.filter(is_featured=True)
        return qs

    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        lookup_value = self.kwargs.get(self.lookup_field)
        if str(lookup_value).isdigit():
            return get_object_or_404(queryset, Q(pk=int(lookup_value)) | Q(slug=lookup_value))
        return get_object_or_404(queryset, slug=lookup_value)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        related = (
            Event.objects.filter(is_published=True)
            .exclude(pk=instance.pk)
            .order_by("event_date")[:3]
        )
        data = serializer.data
        data["related_events"] = EventSerializer(related, many=True, context={"request": request}).data
        return Response(data)

    @action(detail=True, methods=["post"], url_path="rsvp")
    def submit_rsvp(self, request, slug=None):
        event = self.get_object()
        if not event.rsvp_enabled:
            return Response(
                {"detail": "RSVP is not open for this event."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = EventRSVPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        rsvp = serializer.save(event=event)
        return Response(
            {
                "detail": "Your seat reservation has been confirmed.",
                "rsvp": EventRSVPSerializer(rsvp).data,
            },
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["get"], url_path="ics")
    def download_ics(self, request, slug=None):
        event = self.get_object()
        dt_start = event.event_date.strftime("%Y%m%dT%H%M%SZ")
        dt_end = (event.event_date + timedelta(hours=1, minutes=30)).strftime("%Y%m%dT%H%M%SZ")
        location = f"{event.venue} - {event.address}".strip(" -")
        description = event.description.replace("\n", "\\n")
        ics = "\r\n".join(
            [
                "BEGIN:VCALENDAR",
                "VERSION:2.0",
                "PRODID:-//TIBC Ogbomoso//Church Website//EN",
                "BEGIN:VEVENT",
                f"UID:event-{event.id}@tibc.local",
                f"DTSTART:{dt_start}",
                f"DTEND:{dt_end}",
                f"SUMMARY:{event.title}",
                f"LOCATION:{location}",
                f"DESCRIPTION:{description}",
                "END:VEVENT",
                "END:VCALENDAR",
            ]
        )
        response = HttpResponse(ics, content_type="text/calendar; charset=utf-8")
        response["Content-Disposition"] = f'attachment; filename="{event.slug}.ics"'
        return response


class AdminEventViewSet(viewsets.ModelViewSet):
    """Protected administrator CRUD for events, Cloudinary images, and RSVPs."""

    serializer_class = EventSerializer
    permission_classes = [IsAdminStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = Event.objects.all()
        search = (self.request.query_params.get("search") or "").strip()
        status_filter = (self.request.query_params.get("status") or "").strip().lower()
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(venue__icontains=search)
                | Q(category__icontains=search)
            )
        if status_filter == "published":
            qs = qs.filter(is_published=True)
        elif status_filter == "draft":
            qs = qs.filter(is_published=False)
        return qs

    def perform_destroy(self, instance):
        if instance.image_public_id:
            delete_cloudinary_image(instance.image_public_id)
        instance.delete()

    @action(detail=True, methods=["post"], url_path="toggle-publish")
    def toggle_publish(self, request, pk=None):
        event = self.get_object()
        event.is_published = not event.is_published
        event.save(update_fields=["is_published", "updated_at"])
        return Response(self.get_serializer(event).data, status=status.HTTP_200_OK)

    @action(detail=True, methods=["get"], url_path="rsvps")
    def list_rsvps(self, request, pk=None):
        event = self.get_object()
        rsvps = event.rsvps.all()
        return Response(EventRSVPSerializer(rsvps, many=True).data, status=status.HTTP_200_OK)


class AdminRSVPViewSet(viewsets.ReadOnlyModelViewSet):
    """List all RSVPs or filter by event."""

    serializer_class = EventRSVPSerializer
    permission_classes = [IsAdminStaff]

    def get_queryset(self):
        qs = EventRSVP.objects.select_related("event").all()
        event_id = self.request.query_params.get("event")
        if event_id and str(event_id).isdigit():
            qs = qs.filter(event_id=int(event_id))
        return qs
