import os
import uuid
from pathlib import Path

import cloudinary
import cloudinary.uploader
from django.conf import settings
from django.core.exceptions import ValidationError
from PIL import Image, UnidentifiedImageError


def validate_image_file(uploaded_file) -> None:
    """Validate uploaded image size, MIME type, and file integrity."""
    if uploaded_file is None:
        return

    if uploaded_file.size > settings.MAX_IMAGE_UPLOAD_BYTES:
        max_mb = settings.MAX_IMAGE_UPLOAD_BYTES // (1024 * 1024)
        raise ValidationError(f"Image file size must not exceed {max_mb} MB.")

    content_type = getattr(uploaded_file, "content_type", "")
    if content_type and content_type.lower() not in settings.ALLOWED_IMAGE_MIME_TYPES:
        raise ValidationError("Unsupported image format. Please upload a JPEG, PNG, or WebP image.")

    try:
        uploaded_file.seek(0)
        with Image.open(uploaded_file) as img:
            img.verify()
        uploaded_file.seek(0)
    except (UnidentifiedImageError, OSError) as exc:
        raise ValidationError("Uploaded file is not a valid image.") from exc


def _configure_cloudinary() -> None:
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


def upload_image(uploaded_file, subfolder: str = "uploads", request=None) -> tuple[str, str]:
    """
    Validate and upload an image to Cloudinary when configured, or to the
    external configurable MEDIA_ROOT directory for local development.

    Returns (image_url, public_id).
    """
    validate_image_file(uploaded_file)

    if settings.CLOUDINARY_ENABLED:
        _configure_cloudinary()
        folder = f"{settings.CLOUDINARY_FOLDER}/{subfolder}".strip("/")
        result = cloudinary.uploader.upload(
            uploaded_file,
            folder=folder,
            resource_type="image",
            overwrite=False,
        )
        return result["secure_url"], result.get("public_id", "")

    # Configurable local fallback stored outside the repository
    ext = Path(uploaded_file.name).suffix.lower() or ".jpg"
    if ext not in {".jpg", ".jpeg", ".png", ".webp"}:
        ext = ".jpg"
    filename = f"{uuid.uuid4().hex}{ext}"
    rel_path = os.path.join(subfolder, filename)
    dest_path = Path(settings.MEDIA_ROOT) / rel_path
    dest_path.parent.mkdir(parents=True, exist_ok=True)

    uploaded_file.seek(0)
    with open(dest_path, "wb") as fh:
        for chunk in uploaded_file.chunks():
            fh.write(chunk)

    media_rel_url = f"{settings.MEDIA_URL.rstrip('/')}/{subfolder}/{filename}"
    if request is not None:
        return request.build_absolute_uri(media_rel_url), ""
    return media_rel_url, ""


def delete_cloudinary_image(public_id: str) -> None:
    """Delete an image from Cloudinary if configured and public_id is present."""
    if not public_id or not settings.CLOUDINARY_ENABLED:
        return
    try:
        _configure_cloudinary()
        cloudinary.uploader.destroy(public_id, resource_type="image")
    except Exception:
        # Never block CRUD operations if remote cleanup fails
        pass
