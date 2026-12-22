from django.db import models
from django.utils.text import slugify


class Event(models.Model):
    CATEGORY_CHOICES = [
        ("Worship", "Worship"),
        ("Fellowship", "Fellowship"),
        ("Choir & Music", "Choir & Music"),
        ("Outreach", "Outreach"),
        ("General", "General"),
    ]

    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=280, unique=True, blank=True)
    category = models.CharField(max_length=64, choices=CATEGORY_CHOICES, default="Worship")
    event_date = models.DateTimeField()
    end_time_label = models.CharField(max_length=80, blank=True, default="")
    venue = models.CharField(max_length=200)
    address = models.CharField(max_length=255, blank=True, default="")
    lead_pastor = models.CharField(max_length=160, blank=True, default="")
    admission_note = models.CharField(max_length=200, blank=True, default="Free & Open to All")
    summary = models.TextField(blank=True, default="")
    description = models.TextField()
    order_of_evening = models.JSONField(default=list, blank=True)
    image_url = models.URLField(max_length=500, blank=True, default="")
    image_public_id = models.CharField(max_length=255, blank=True, default="")
    rsvp_enabled = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["event_date", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            base_slug = slugify(self.title)[:240] or "event"
            slug = base_slug
            counter = 1
            while Event.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            self.slug = slug
        if not self.summary and self.description:
            self.summary = self.description[:220]
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.title} ({self.event_date:%Y-%m-%d})"


class EventRSVP(models.Model):
    event = models.ForeignKey(Event, related_name="rsvps", on_delete=models.CASCADE)
    full_name = models.CharField(max_length=160)
    email = models.EmailField()
    guests_count = models.PositiveSmallIntegerField(default=1)
    needs_nursery = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.full_name} ({self.guests_count} guests) - {self.event.title}"
