from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from config.media_storage import delete_cloudinary_image, upload_image
from .models import (
    Announcement,
    ContactMessage,
    GivingAccount,
    Pastor,
    ServiceSchedule,
    SiteSettings,
)


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = "__all__"
        read_only_fields = ["id", "updated_at"]


class ServiceScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceSchedule
        fields = "__all__"


class PastorSerializer(serializers.ModelSerializer):
    photo = serializers.ImageField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = Pastor
        fields = [
            "id",
            "name",
            "role",
            "bio",
            "photo_url",
            "photo",
            "display_order",
            "is_active",
        ]

    def _handle_photo(self, instance, photo_file):
        if photo_file is None:
            return {}
        request = self.context.get("request")
        try:
            url, public_id = upload_image(photo_file, subfolder="pastors", request=request)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"photo": exc.messages})
        if instance and instance.photo_public_id and instance.photo_public_id != public_id:
            delete_cloudinary_image(instance.photo_public_id)
        return {"photo_url": url, "photo_public_id": public_id}

    def create(self, validated_data):
        photo_file = validated_data.pop("photo", None)
        if photo_file is not None:
            validated_data.update(self._handle_photo(None, photo_file))
        return super().create(validated_data)

    def update(self, instance, validated_data):
        photo_file = validated_data.pop("photo", None)
        if photo_file is not None:
            validated_data.update(self._handle_photo(instance, photo_file))
        return super().update(instance, validated_data)


class GivingAccountSerializer(serializers.ModelSerializer):
    class Meta:
        model = GivingAccount
        fields = "__all__"


class AnnouncementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Announcement
        fields = [
            "id",
            "badge_label",
            "title",
            "body",
            "date_range_label",
            "is_published",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "topic",
            "message",
            "is_confidential",
            "is_read",
            "created_at",
        ]
        read_only_fields = ["id", "is_read", "created_at"]

    def validate_full_name(self, value: str) -> str:
        val = value.strip()
        if len(val) < 2:
            raise serializers.ValidationError("Please enter your full name.")
        return val

    def validate_message(self, value: str) -> str:
        val = value.strip()
        if len(val) < 5:
            raise serializers.ValidationError("Please include a short message (at least 5 characters).")
        return val


class AdminContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = [
            "id",
            "full_name",
            "email",
            "phone",
            "topic",
            "message",
            "is_confidential",
            "is_read",
            "created_at",
        ]
        read_only_fields = ["id", "created_at"]
