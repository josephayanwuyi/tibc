from django.db import models


class SiteSettings(models.Model):
    church_name = models.CharField(max_length=120, default="TIBC")
    church_subtitle = models.CharField(max_length=120, default="OGBOMOSO")
    short_footer_label = models.CharField(
        max_length=200,
        default="© 2026 TIBC - No. 2 Papa Alapo, Ogbomoso.",
    )
    footer_about = models.TextField(
        default="A historic, welcoming congregation rooted in scripture, quiet liturgy, and compassionate service to our city."
    )

    # Homepage Hero
    hero_eyebrow = models.CharField(
        max_length=200,
        default="SUNDAYS AT 9:30 AM · PAPA ALAPO, OGBOMOSO.",
    )
    hero_headline_prefix = models.CharField(max_length=120, default="A QUIET PLACE TO")
    hero_headline_highlight = models.CharField(max_length=120, default="BELONG AND GROW")
    hero_headline_suffix = models.CharField(max_length=120, default="IN FAITH.")
    hero_subtitle = models.TextField(
        default="All worshippers especially those worshiping with us for the first time (our guest) are welcome to the Church!"
    )

    # Service Times & Address
    sunday_service_times = models.CharField(max_length=160, default="Sundays · 9:00 AM & 11:00 AM")
    midweek_prayer_time = models.CharField(max_length=160, default="Wednesdays · 6:30 PM")
    sanctuary_address = models.CharField(
        max_length=255,
        default="No. 2 Papa Alapo, Ogbomoso, Oyo State",
    )
    directions_url = models.URLField(
        max_length=500,
        blank=True,
        default="https://maps.google.com/?q=Papa+Alapo+Ogbomoso",
    )

    # Welcome / About
    welcome_eyebrow = models.CharField(max_length=160, default="WELCOME TO TEMPLE INDEPENDENT BAPTIST CHURCH")
    welcome_headline = models.CharField(
        max_length=255,
        default="WE ARE A NEIGHBORHOOD CHURCH ROOTED IN SCRIPTURE, OPEN TO EVERY NEIGHBOR.",
    )
    vision_title = models.CharField(
        max_length=200,
        default="A COMMUNITY SHAPED BY GRACE, TABLE FELLOWSHIP, AND QUIET SERVICE.",
    )
    vision_body = models.TextField(
        default="Our mission is to gather weekly around scripture and prayer, cultivate honest friendship across generations, and serve our neighborhood with steady hospitality."
    )
    mission_body = models.TextField(
        default="We are committed to helping people explore historic Christian faith without pressure. Whether you join us on Sunday morning or at a midweek meal, there is room for your questions and your story."
    )

    # About Page Structured Sections
    about_hero_eyebrow = models.CharField(
        max_length=200, default="ABOUT OUR PARISH · PAPA ALAPO, OGBOMOSO"
    )
    about_hero_headline = models.CharField(
        max_length=255,
        default="A NEIGHBORHOOD CHURCH ROOTED IN HISTORIC FAITH AND EVERYDAY HOSPITALITY.",
    )
    about_hero_aside = models.TextField(
        default="We gather weekly around scripture, prayer, and a shared table open to every neighbor."
    )
    history_eyebrow = models.CharField(max_length=120, default="OUR STORY & HISTORY")
    history_headline = models.CharField(
        max_length=255, default="YEARS OF QUIET FAITHFULNESS IN OUR CITY."
    )
    history_body = models.TextField(
        default="Our congregation began as a small group of neighbors praying for a church that felt less like an event and more like a family.\n\nOver the years, we have grown into a multi-generational parish of long-time residents, students, and young families. Today, our weekly rhythm remains simple: unhurried Sunday worship, midweek prayer, and shared meals."
    )
    history_milestones = models.JSONField(default=list, blank=True)
    beliefs = models.JSONField(default=list, blank=True)
    values = models.JSONField(default=list, blank=True)

    # Contact & Visitor Notes
    email = models.EmailField(default="hello@tibcogbomoso.org")
    prayer_email = models.EmailField(default="prayer@tibcogbomoso.org")
    phone_primary = models.CharField(max_length=40, default="+234 803 555 0194")
    phone_secondary = models.CharField(max_length=40, blank=True, default="+234 803 555 0148")
    office_hours = models.CharField(max_length=120, default="Tue – Fri · 9:00 AM – 4:00 PM")
    finding_us_note = models.TextField(
        default="Located along Papa Alapo in Ogbomoso. Look for our welcoming sanctuary courtyard and hospitality team."
    )
    transit_note = models.CharField(
        max_length=255,
        default="Accessible via main town routes through Papa Alapo junction.",
    )
    parking_note = models.CharField(
        max_length=255,
        default="Complimentary parish lot adjacent to the Fellowship Hall on Sunday mornings.",
    )
    accessibility_note = models.CharField(
        max_length=255,
        default="Step-free courtyard entrance, assisted seating, and family nursery care.",
    )

    # Social Links
    instagram_url = models.URLField(max_length=500, blank=True, default="https://instagram.com")
    youtube_url = models.URLField(max_length=500, blank=True, default="https://youtube.com")
    spotify_url = models.URLField(max_length=500, blank=True, default="https://open.spotify.com")

    # Giving Banner & Page Copy
    giving_banner_eyebrow = models.CharField(max_length=100, default="WANT TO GIVE")
    giving_banner_headline = models.CharField(
        max_length=200, default="OFFERING, TITHE OR SEED OF FAITH"
    )
    giving_banner_copy = models.TextField(
        default="When you give, you're not just donating; you're investing in transformed lives, restored hearts, and the growth of God's kingdom."
    )
    giving_quote = models.TextField(
        default="Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver."
    )
    giving_quote_ref = models.CharField(max_length=80, default="— 2 CORINTHIANS 9:7")

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Site Settings"
        verbose_name_plural = "Site Settings"

    @classmethod
    def get_solo(cls):
        obj = cls.objects.first()
        if obj is None:
            obj = cls.objects.create()
        return obj

    def __str__(self) -> str:
        return f"{self.church_name} {self.church_subtitle} Settings"


class ServiceSchedule(models.Model):
    title = models.CharField(max_length=160)
    day_time = models.CharField(max_length=120)
    location = models.CharField(max_length=200, blank=True, default="")
    description = models.TextField()
    icon_name = models.CharField(max_length=60, default="church")
    cta_label = models.CharField(max_length=80, default="Plan a Visit")
    cta_link = models.CharField(max_length=200, default="/contact")
    show_on_home = models.BooleanField(default=True)
    display_order = models.PositiveSmallIntegerField(default=1)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self) -> str:
        return f"{self.title} ({self.day_time})"


class Pastor(models.Model):
    name = models.CharField(max_length=160)
    role = models.CharField(max_length=120)
    bio = models.TextField()
    photo_url = models.URLField(max_length=500, blank=True, default="")
    photo_public_id = models.CharField(max_length=255, blank=True, default="")
    display_order = models.PositiveSmallIntegerField(default=1)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self) -> str:
        return f"{self.name} - {self.role}"


class GivingAccount(models.Model):
    fund_category = models.CharField(max_length=100, default="GENERAL FUND")
    title = models.CharField(max_length=160)
    description = models.TextField()
    bank_name = models.CharField(max_length=120, blank=True, default="")
    routing_or_code = models.CharField(max_length=80, blank=True, default="")
    account_number = models.CharField(max_length=80, blank=True, default="")
    zelle_email = models.CharField(max_length=160, blank=True, default="")
    payable_to = models.CharField(max_length=160, blank=True, default="")
    tax_id = models.CharField(max_length=80, blank=True, default="")
    display_order = models.PositiveSmallIntegerField(default=1)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["display_order", "id"]

    def __str__(self) -> str:
        return self.title


class Announcement(models.Model):
    badge_label = models.CharField(max_length=80, default="PARISH NOTICE")
    title = models.CharField(max_length=200)
    body = models.TextField()
    date_range_label = models.CharField(max_length=100, blank=True, default="")
    is_published = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title


class ContactMessage(models.Model):
    TOPIC_CHOICES = [
        ("Plan a Sunday Visit", "Plan a Sunday Visit"),
        ("Prayer Request", "Prayer Request"),
        ("Membership & Baptism", "Membership & Baptism"),
        ("General Inquiry", "General Inquiry"),
    ]

    full_name = models.CharField(max_length=160)
    email = models.EmailField()
    phone = models.CharField(max_length=40, blank=True, default="")
    topic = models.CharField(max_length=80, default="Plan a Sunday Visit")
    message = models.TextField()
    is_confidential = models.BooleanField(default=False)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.full_name} - {self.topic}"
