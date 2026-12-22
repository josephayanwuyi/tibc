from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from config.media_storage import delete_cloudinary_image
from config.permissions import IsAdminStaff
from .models import Sermon
from .serializers import SermonSerializer


class PublicSermonViewSet(viewsets.ReadOnlyModelViewSet):
    """Public read-only access to published sermons."""

    serializer_class = SermonSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        qs = Sermon.objects.filter(is_published=True)
        search = (self.request.query_params.get("search") or "").strip()
        series = (self.request.query_params.get("series") or "").strip()
        featured = (self.request.query_params.get("featured") or "").strip().lower()

        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(preacher__icontains=search)
                | Q(scripture_reference__icontains=search)
                | Q(series__icontains=search)
                | Q(summary__icontains=search)
            )
        if series and series.lower() != "all":
            qs = qs.filter(series__iexact=series)
        if featured in {"1", "true", "yes"}:
            qs = qs.filter(is_featured=True)
        return qs

    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        lookup_value = self.kwargs.get(self.lookup_field)
        if str(lookup_value).isdigit():
            obj = get_object_or_404(queryset, Q(pk=int(lookup_value)) | Q(slug=lookup_value))
        else:
            obj = get_object_or_404(queryset, slug=lookup_value)
        return obj

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        related = (
            Sermon.objects.filter(is_published=True)
            .exclude(pk=instance.pk)
            .order_by("-sermon_date")[:3]
        )
        data = serializer.data
        data["related_sermons"] = SermonSerializer(related, many=True, context={"request": request}).data
        return Response(data)

    @action(detail=False, methods=["get"], url_path="series")
    def series_list(self, request):
        series_values = (
            Sermon.objects.filter(is_published=True)
            .exclude(series="")
            .values_list("series", flat=True)
            .distinct()
        )
        return Response(sorted(set(series_values)))


class AdminSermonViewSet(viewsets.ModelViewSet):
    """Protected administrator CRUD for sermons and thumbnails."""

    serializer_class = SermonSerializer
    permission_classes = [IsAdminStaff]
    parser_classes = [MultiPartParser, FormParser, JSONParser]

    def get_queryset(self):
        qs = Sermon.objects.all()
        search = (self.request.query_params.get("search") or "").strip()
        status_filter = (self.request.query_params.get("status") or "").strip().lower()
        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(preacher__icontains=search)
                | Q(series__icontains=search)
                | Q(scripture_reference__icontains=search)
            )
        if status_filter == "published":
            qs = qs.filter(is_published=True)
        elif status_filter == "draft":
            qs = qs.filter(is_published=False)
        return qs

    def perform_destroy(self, instance):
        if instance.thumbnail_public_id:
            delete_cloudinary_image(instance.thumbnail_public_id)
        instance.delete()

    @action(detail=True, methods=["post"], url_path="toggle-publish")
    def toggle_publish(self, request, pk=None):
        sermon = self.get_object()
        sermon.is_published = not sermon.is_published
        sermon.save(update_fields=["is_published", "updated_at"])
        return Response(self.get_serializer(sermon).data, status=status.HTTP_200_OK)
