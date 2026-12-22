import re
from urllib.parse import parse_qs, urlparse

from django.db import models
from django.utils.text import slugify


def extract_youtube_id(url: str) -> str:
    """Extract a YouTube 11-character video ID from standard, short, or embed URLs."""
    if not url:
        return ""
    parsed = urlparse(url.strip())
    host = (parsed.netloc or "").lower()
    path = parsed.path.strip("/")

    if "youtu.be" in host:
        candidate = path.split("/")[0]
        return candidate if re.match(r"^[A-Za-z0-9_-]{6,20}$", candidate) else ""

    if "youtube.com" in host or "youtube-nocookie.com" in host:
        if path == "watch":
            vid = parse_qs(parsed.query).get("v", [""])[0]
            return vid if re.match(r"^[A-Za-z0-9_-]{6,20}$", vid) else ""
        parts = path.split("/")
        if len(parts) >= 2 and parts[0] in {"embed", "shorts", "live", "v"}:
            candidate = parts[1]
            return candidate if re.match(r"^[A-Za-z0-9_-]{6,20}$", candidate) else ""
    return ""


class Sermon(models.Model):
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    preacher = models.CharField(max_length=160)
    series = models.CharField(max_length=160, blank=True, default="")
    scripture_reference = models.CharField(max_length=160, blank=True, default="")
    sermon_date = models.DateField()
    duration_label = models.CharField(max_length=40, blank=True, default="38 min")
    youtube_url = models.URLField(max_length=500)
    youtube_video_id = models.CharField(max_length=32, blank=True, default="")
    thumbnail_url = models.URLField(max_length=500, blank=True, default="")
    thumbnail_public_id = models.CharField(max_length=255, blank=True, default="")
    summary = models.TextField()
    notes = models.TextField(blank=True, default="")
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-sermon_date", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)[:240] or "sermon"
            slug = base_slug
            counter = 1
            while Sermon.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        self.youtube_video_id = extract_youtube_id(self.youtube_url)
        super().save(*args, **kwargs)

    @property
    def youtube_embed_url(self) -> str:
        if self.youtube_video_id:
            return f"https://www.youtube.com/embed/{self.youtube_video_id}?rel=0"
        return self.youtube_url

    @property
    def resolved_thumbnail_url(self) -> str:
        if self.thumbnail_url:
            return self.thumbnail_url
        if self.youtube_video_id:
            return f"https://img.youtube.com/vi/{self.youtube_video_id}/hqdefault.jpg"
        return ""

    def __str__(self) -> str:
        return f"{self.title} ({self.sermon_date})"
