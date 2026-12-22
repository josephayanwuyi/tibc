from django.contrib import admin
from .models import Sermon


@admin.register(Sermon)
class SermonAdmin(admin.ModelAdmin):
    list_display = ("title", "preacher", "series", "sermon_date", "is_featured", "is_published")
    list_filter = ("is_published", "is_featured", "series")
    search_fields = ("title", "preacher", "scripture_reference")
