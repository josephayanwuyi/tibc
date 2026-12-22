from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import serializers

from config.media_storage import delete_cloudinary_image, upload_image
from .models import Sermon, extract_youtube_id


class SermonSerializer(serializers.ModelSerializer):
    youtube_embed_url = serializers.ReadOnlyField()
    resolved_thumbnail_url = serializers.ReadOnlyField()
    thumbnail = serializers.ImageField(write_only=True, required=False, allow_null=True)

    class Meta:
        model = Sermon
        fields = [
            "id",
            "title",
            "slug",
            "preacher",
            "series",
            "scripture_reference",
            "sermon_date",
            "duration_label",
            "youtube_url",
            "youtube_video_id",
            "youtube_embed_url",
            "thumbnail_url",
            "resolved_thumbnail_url",
            "thumbnail",
            "summary",
            "notes",
            "is_featured",
            "is_published",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "slug", "youtube_video_id", "created_at", "updated_at"]

    def validate_youtube_url(self, value: str) -> str:
        val = (value or "").strip()
        if not val:
            raise serializers.ValidationError("A YouTube sermon URL is required.")
        vid = extract_youtube_id(val)
        if not vid:
            raise serializers.ValidationError(
                "Please enter a valid YouTube link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)."
            )
        return val

    def _handle_thumbnail(self, instance, thumbnail_file):
        if thumbnail_file is None:
            return {}
        request = self.context.get("request")
        try:
            url, public_id = upload_image(thumbnail_file, subfolder="sermons", request=request)
        except DjangoValidationError as exc:
            raise serializers.ValidationError({"thumbnail": exc.messages})
        if instance and instance.thumbnail_public_id and instance.thumbnail_public_id != public_id:
            delete_cloudinary_image(instance.thumbnail_public_id)
        return {"thumbnail_url": url, "thumbnail_public_id": public_id}

    def create(self, validated_data):
        thumbnail_file = validated_data.pop("thumbnail", None)
        if thumbnail_file is not None:
            validated_data.update(self._handle_thumbnail(None, thumbnail_file))
        if validated_data.get("is_featured"):
            Sermon.objects.filter(is_featured=True).update(is_featured=False)
        return super().create(validated_data)

    def update(self, instance, validated_data):
        thumbnail_file = validated_data.pop("thumbnail", None)
        if thumbnail_file is not None:
            validated_data.update(self._handle_thumbnail(instance, thumbnail_file))
        if validated_data.get("is_featured"):
            Sermon.objects.filter(is_featured=True).exclude(pk=instance.pk).update(is_featured=False)
        return super().update(instance, validated_data)
