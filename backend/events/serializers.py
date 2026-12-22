import json

from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Sum
from rest_framework import serializers

from config.media_storage import delete_cloudinary_image, upload_image
from .models import Event, EventRSVP


class EventRSVPSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source="event.title", read_only=True)

    class Meta:
        model = EventRSVP
        fields = [
            "id",
            "event",
            "event_title",
            "full_name",
            "email",
            "guests_count",
            "needs_nursery",
            "created_at",
        ]
        read_only_fields = ["id", "event", "event_title", "created_at"]

    def validate_guests_count(self, value: int) -> int:
        if value < 1 or value > 20:
            raise serializers.ValidationError("Number of guests must be between 1 and 20.")
        return value


class EventSerializer(serializers.ModelSerializer):
    image = serializers.ImageField(write_only=True, required=False, allow_null=True)
    rsvp_count = serializers.SerializerMethodField()
    rsvp_seats = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "event_date",
            "end_time_label",
            "venue",
            "address",
            "lead_pastor",
            "admission_note",
            "summary",
            "description",
            "order_of_evening",
            "image_url",
            "image",
            "rsvp_enabled",
            "is_featured",
            "is_published",
            "rsvp_count",
            "rsvp_seats",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "slug", "created_at", "updated_at"]

    def get_rsvp_count(self, obj) -> int:
        return obj.rsvps.count()

    def get_rsvp_seats(self, obj) -> int:
        total = obj.rsvps.aggregate(total=Sum("guests_count"))["total"]
        return int(total or 0)

    def validate_order_of_evening(self, value):
        if isinstance(value, str):
            try:
                value = json.loads(value)
            except json.JSONDecodeError as exc:
                raise serializers.ValidationError("Invalid JSON for order of evening.") from exc
        if value is None:
            return []
        if not isinstance(value, list):
            raise serializers.ValidationError("Order of evening must be a list of items.")
        return value

    def _handle_image(self, instance, image_file):
        if image_file is None:
            return {}
        request = self.context.get("request")
        try:
            url, public_id = upload_image(image_file, subfolder="events", request=request)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"image": exc.messages})
        if instance and instance.image_public_id and instance.image_public_id != public_id:
            delete_cloudinary_image(instance.image_public_id)
        return {"image_url": url, "image_public_id": public_id}

    def create(self, validated_data):
        image_file = validated_data.pop("image", None)
        if image_file is not None:
            validated_data.update(self._handle_image(None, image_file))
        if validated_data.get("is_featured"):
            Event.objects.filter(is_featured=True).update(is_featured=False)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        image_file = validated_data.pop("image", None)
        if image_file is not None:
            validated_data.update(self._handle_image(instance, image_file))
        if validated_data.get("is_featured"):
            Event.objects.filter(is_featured=True).exclude(pk=instance.pk).update(is_featured=False)
        return super().update(instance, validated_data)
