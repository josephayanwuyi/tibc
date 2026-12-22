from django.contrib import admin
from .models import Event, EventRSVP


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "event_date", "venue", "is_featured", "is_published")
    list_filter = ("is_published", "is_featured", "category")
    search_fields = ("title", "venue", "description")


@admin.register(EventRSVP)
class EventRSVPAdmin(admin.ModelAdmin):
    list_display = ("full_name", "email", "event", "guests_count", "needs_nursery", "created_at")
    list_filter = ("needs_nursery", "event")
