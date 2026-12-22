from django.contrib import admin
from .models import (
    Announcement,
    ContactMessage,
    GivingAccount,
    Pastor,
    ServiceSchedule,
    SiteSettings,
)

admin.site.register(SiteSettings)
admin.site.register(ServiceSchedule)
admin.site.register(Pastor)
admin.site.register(GivingAccount)
admin.site.register(Announcement)
admin.site.register(ContactMessage)
