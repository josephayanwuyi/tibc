import os
from datetime import date, datetime, timezone as dt_timezone

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from content.models import (
    Announcement,
    ContactMessage,
    GivingAccount,
    Pastor,
    ServiceSchedule,
    SiteSettings,
)
from events.models import Event, EventRSVP
from sermons.models import Sermon

User = get_user_model()


class Command(BaseCommand):
    help = "Seed initial TIBC / Covenant Chapel church content, sermons, events, and optional admin user."

    def handle(self, *args, **options):
        admin_email = os.getenv("ADMIN_EMAIL", "").strip()
        admin_password = os.getenv("ADMIN_PASSWORD", "").strip()
        admin_name = os.getenv("ADMIN_NAME", "Rev. T. Lindqvist").strip()

        if admin_email and admin_password:
            parts = admin_name.split(" ", 1)
            first_name = parts[0]
            last_name = parts[1] if len(parts) > 1 else ""
            user, created = User.objects.get_or_create(
                username=admin_email,
                defaults={
                    "email": admin_email,
                    "first_name": first_name,
                    "last_name": last_name,
                    "is_staff": True,
                    "is_superuser": True,
                },
            )
            if created:
                user.set_password(admin_password)
                user.save()
                self.stdout.write(self.style.SUCCESS(f"Created admin user: {admin_email}"))
            else:
                self.stdout.write(f"Admin user already exists: {admin_email}")
        else:
            self.stdout.write(
                self.style.WARNING(
                    "Skipping admin user creation (set ADMIN_EMAIL and ADMIN_PASSWORD in .env to seed admin user)."
                )
            )

        settings_obj, _ = SiteSettings.objects.get_or_create(pk=1)
        if not settings_obj.history_milestones:
            settings_obj.history_milestones = [
                {"year": "2014", "label": "First Sunday gathering in a neighborhood storefront"},
                {"year": "2018", "label": "Restored and moved into our brick chapel sanctuary"},
                {"year": "2024", "label": "Launched weekly community meals and neighborhood outreach"},
            ]
        if not settings_obj.beliefs:
            settings_obj.beliefs = [
                {
                    "title": "THE HOLY SCRIPTURES",
                    "body": "We believe the Old and New Testaments are the inspired, trustworthy word of God, revealing God's character and serving as our final authority for faith and life.",
                },
                {
                    "title": "THE TRIUNE GOD",
                    "body": "We worship one God eternally existing in three persons—Father, Son, and Holy Spirit—creator of all things and faithful redeemer of His people.",
                },
                {
                    "title": "GRACE & REDEMPTION IN CHRIST",
                    "body": "Through the life, death, and resurrection of Jesus Christ, we are forgiven, reconciled to God, and invited into a life of renewal by grace through faith.",
                },
                {
                    "title": "THE CHURCH & HOPE",
                    "body": "We believe the church is called to embody Christ's love through word, sacrament, reconciliation, and compassionate service until He makes all things new.",
                },
            ]
        if not settings_obj.values:
            settings_obj.values = [
                {
                    "title": "UNHURRIED SCRIPTURE & PRAYER",
                    "body": "We make room for silence, thoughtful preaching, and historic liturgy so worship feels grounded rather than rushed.",
                },
                {
                    "title": "HOSPITALITY AT THE TABLE",
                    "body": "Faith grows in living rooms as much as sanctuaries. Parish dinners and neighborhood groups keep our doors open all week.",
                },
                {
                    "title": "HONEST QUESTIONS WELCOME",
                    "body": "Whether you have followed Jesus for decades or are stepping into a church for the first time, doubt and curiosity are respected here.",
                },
                {
                    "title": "GENEROUS LOCAL PRESENCE",
                    "body": "We invest our time and resources into our neighbors, partnering quietly with local schools, food pantries, and families.",
                },
            ]
        settings_obj.save()

        if ServiceSchedule.objects.count() == 0:
            ServiceSchedule.objects.bulk_create(
                [
                    ServiceSchedule(
                        title="SUNDAYS | 9:00 AM & 11:00 AM",
                        day_time="Sundays · 9:00 AM & 11:00 AM",
                        location="No. 2 Papa Alapo, Ogbomoso",
                        description="Experience thoughtful scripture teaching, acoustic and choral worship, and nursery care for young families.",
                        icon_name="church",
                        cta_label="Get Directions",
                        cta_link="/contact",
                        show_on_home=True,
                        display_order=1,
                    ),
                    ServiceSchedule(
                        title="MIDWEEK PRAYER",
                        day_time="Wednesdays · 6:30 PM",
                        location="Side Chapel · Open to All",
                        description="Pause midweek and gather with neighbors for quiet evening prayer every Wednesday from 6:30 PM to 7:30 PM.",
                        icon_name="volunteer_activism",
                        cta_label="Plan a Visit",
                        cta_link="/contact",
                        show_on_home=True,
                        display_order=2,
                    ),
                    ServiceSchedule(
                        title="JOIN ONLINE",
                        day_time="Fri · 6:00 PM Youth & Study",
                        location="YouTube Livestream & Archive",
                        description="Traveling or joining from home? Watch our Sunday morning livestream and browse past teachings on YouTube.",
                        icon_name="smart_display",
                        cta_label="Watch",
                        cta_link="/sermons",
                        show_on_home=True,
                        display_order=3,
                    ),
                ]
            )

        if Pastor.objects.count() == 0:
            Pastor.objects.bulk_create(
                [
                    Pastor(
                        name="REV. THOMAS LINDQVIST",
                        role="SENIOR PASTOR",
                        bio="Thomas has served our congregation since its founding. He leads Sunday preaching and pastoral formation, and is deeply committed to expository teaching and neighborhood hospitality.",
                        display_order=1,
                    ),
                    Pastor(
                        name="PASTOR MIRIAM OKAFOR",
                        role="ASSOCIATE PASTOR",
                        bio="Miriam oversees neighborhood parish groups, pastoral care, and local ministry partnerships. Before joining our pastoral team, she served in community chaplaincy.",
                        display_order=2,
                    ),
                ]
            )

        if GivingAccount.objects.count() == 0:
            GivingAccount.objects.bulk_create(
                [
                    GivingAccount(
                        fund_category="GENERAL FUND",
                        title="TITHES & OFFERINGS",
                        description="Supports weekly worship, pastoral care, youth ministry, and daily parish operations.",
                        bank_name="First Bank Nigeria",
                        routing_or_code="011-OGB",
                        account_number="2034-8921-04",
                        display_order=1,
                    ),
                    GivingAccount(
                        fund_category="MERCY & OUTREACH",
                        title="BENEVOLENCE FUND",
                        description="Direct emergency assistance, food pantry staples, and family support across Ogbomoso.",
                        bank_name="Guaranty Trust Bank",
                        routing_or_code="058-OGB",
                        account_number="0410-8921-19",
                        display_order=2,
                    ),
                    GivingAccount(
                        fund_category="MISSIONS & MAIL",
                        title="ONLINE & OFFICE GIVING",
                        description="Send directly via bank transfer or reach our parish office during Tuesday–Friday hours.",
                        zelle_email="give@tibcogbomoso.org",
                        payable_to="Temple Independent Baptist Church",
                        tax_id="CAC-IT-41892",
                        display_order=3,
                    ),
                ]
            )

        if Sermon.objects.count() == 0:
            sermon_items = [
                dict(
                    title="Grace in the Quiet Places: Learning Stillness from Psalm 46",
                    slug="grace-in-the-quiet-places",
                    preacher="Rev. Thomas Lindqvist",
                    series="Advent Stillness",
                    scripture_reference="Psalm 46:1-11",
                    sermon_date=date(2026, 12, 13),
                    duration_label="38 min",
                    youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                    summary="In a season filled with noise and expectation, Psalm 46 invites us to lay down anxious striving and rest in a God who is already present.",
                    notes=(
                        "In a season filled with noise and expectation, Psalm 46 invites us to lay down anxious striving and rest in a God who is already present in the middle of the city.\n\n"
                        "The psalmist begins not with an escape from trouble, but with an honest look at upheaval—mountains shaking, waters roaring—and anchors our confidence in the quiet river that gladdens the city of God.\n\n"
                        "When we hear the command, \"Be still, and know that I am God,\" stillness is not passivity. It is the courageous decision to stop trying to rescue ourselves and instead receive the steady grace of Christ."
                    ),
                    is_featured=True,
                    is_published=True,
                ),
                dict(
                    title="The Patience of the Watchman",
                    slug="the-patience-of-the-watchman",
                    preacher="Pastor Miriam Okafor",
                    series="Psalms",
                    scripture_reference="Psalm 130",
                    sermon_date=date(2026, 12, 6),
                    duration_label="34 min",
                    youtube_url="https://www.youtube.com/watch?v=M7lc1UVf-VE",
                    summary="Exploring Psalm 130 and how Christian hope sustains us during seasons of waiting, uncertainty, and quiet faithfulness.",
                    notes="Waiting on the Lord is neither passive resignation nor frantic impatience, but expectant trust rooted in steadfast love.",
                    is_featured=False,
                    is_published=True,
                ),
                dict(
                    title="A Table Prepared in the Neighborhood",
                    slug="a-table-prepared-in-the-neighborhood",
                    preacher="Rev. Thomas Lindqvist",
                    series="Table & City",
                    scripture_reference="Luke 14:12-24",
                    sermon_date=date(2026, 11, 29),
                    duration_label="41 min",
                    youtube_url="https://www.youtube.com/watch?v=aqz-KE-bpKQ",
                    summary="Reflections on Luke 14 and why ordinary hospitality remains one of the clearest signs of God's kingdom in a divided city.",
                    notes="Jesus teaches that the banquet of the kingdom is recognized wherever the overlooked are invited to sit at the center of the table.",
                    is_featured=False,
                    is_published=True,
                ),
                dict(
                    title="Light Shining in Quiet Places",
                    slug="light-shining-in-quiet-places",
                    preacher="Rev. Thomas Lindqvist",
                    series="Advent Stillness",
                    scripture_reference="Isaiah 9:2-7",
                    sermon_date=date(2026, 11, 22),
                    duration_label="36 min",
                    youtube_url="https://www.youtube.com/watch?v=jNQXAC9IVRw",
                    summary="Isaiah's promise of dawn breaking over weary people reminds us that God begins His renewal in unexpected places.",
                    notes="Light does not negotiate with darkness; its quiet presence transforms every room it enters.",
                    is_featured=False,
                    is_published=True,
                ),
                dict(
                    title="Hospitality Without Hurry",
                    slug="hospitality-without-hurry",
                    preacher="Pastor Miriam Okafor",
                    series="Table & City",
                    scripture_reference="Romans 12:9-18",
                    sermon_date=date(2026, 11, 15),
                    duration_label="32 min",
                    youtube_url="https://www.youtube.com/watch?v=ysz5S6PUM-U",
                    summary="How slowing down to notice our neighbors turns ordinary meals and conversations into sacred spaces of care.",
                    notes="Practice hospitality with sincerity, patience, and joy.",
                    is_featured=False,
                    is_published=True,
                ),
                dict(
                    title="The Shepherd in the Valley",
                    slug="the-shepherd-in-the-valley",
                    preacher="Rev. Thomas Lindqvist",
                    series="Psalms",
                    scripture_reference="Psalm 23",
                    sermon_date=date(2026, 11, 8),
                    duration_label="39 min",
                    youtube_url="https://www.youtube.com/watch?v=ScMzIvxBSi4",
                    summary="Walking through Psalm 23 verse by verse and learning what it means to trust the Good Shepherd when the path narrows.",
                    notes="Even in the darkest valley, the Shepherd's presence—not the absence of shadows—is our assurance.",
                    is_featured=False,
                    is_published=True,
                ),
                dict(
                    title="The Word Made Flesh",
                    slug="the-word-made-flesh",
                    preacher="Rev. Thomas Lindqvist",
                    series="Advent Stillness",
                    scripture_reference="John 1:1-14",
                    sermon_date=date(2026, 12, 20),
                    duration_label="40 min",
                    youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ",
                    summary="Preparing for our upcoming teaching on the incarnation and God dwelling among us in grace and truth.",
                    notes="Draft study notes for upcoming service.",
                    is_featured=False,
                    is_published=False,
                ),
            ]
            for item in sermon_items:
                Sermon.objects.create(**item)
        else:
            for s in Sermon.objects.filter(youtube_video_id=""):
                s.save()

        if Event.objects.count() == 0:
            ev1 = Event.objects.create(
                title="Lessons & Carols by Candlelight",
                slug="lessons-and-carols-by-candlelight",
                category="Worship",
                event_date=datetime(2026, 12, 20, 19, 0, tzinfo=dt_timezone.utc),
                end_time_label="7:00 PM – 8:30 PM (Doors open 6:30 PM)",
                venue="Main Sanctuary",
                address="No. 2 Papa Alapo, Ogbomoso",
                lead_pastor="Led by Rev. Thomas Lindqvist · With the Sanctuary Choir & Organ",
                admission_note="Free Admission · Nursery & Childcare Provided",
                summary="An evening of nine scripture readings, choral anthems, and congregational hymns lit by candlelight, followed by warm refreshments in the Fellowship Hall.",
                description=(
                    "A quiet, luminous Advent tradition in our parish. Our annual Festival of Nine Lessons and Carols weaves together short scripture readings—from Genesis through the Gospel of John—with choral motets and timeless carols sung by the whole congregation.\n\n"
                    "Whether you have attended for years or are stepping into a sanctuary for the first time, you are warmly welcome. Seating is open; reserving a seat simply helps our hospitality team prepare service booklets and childcare."
                ),
                order_of_evening=[
                    {"title": "ORGAN PRELUDE & LIGHTING OF CANDLES", "subtitle": "Quiet arrival in the Main Sanctuary", "time": "6:45 PM"},
                    {"title": "NINE LESSONS & CHORAL CAROLS", "subtitle": "Scripture readings, choir anthems, and congregation hymns", "time": "7:00 PM"},
                    {"title": "CANDLELIGHT BLESSING & SILENT NIGHT", "subtitle": "Passing the light across the sanctuary pews", "time": "8:05 PM"},
                    {"title": "FELLOWSHIP RECEPTION", "subtitle": "Fellowship Hall, immediately following the service", "time": "8:25 PM"},
                ],
                rsvp_enabled=True,
                is_featured=True,
                is_published=True,
            )
            ev2 = Event.objects.create(
                title="Winter Community Table",
                slug="winter-community-table",
                category="Fellowship",
                event_date=datetime(2026, 12, 23, 18, 0, tzinfo=dt_timezone.utc),
                end_time_label="6:00 PM – 8:00 PM",
                venue="Fellowship Hall",
                address="No. 2 Papa Alapo, Ogbomoso",
                lead_pastor="Hosted by Pastor Miriam Okafor",
                admission_note="Free & Open to All",
                summary="A warm midweek supper for neighbors, students, and families to share a meal and unhurried fellowship.",
                description="Join neighbors, students, and families around a long table in the Fellowship Hall for a shared meal, brief prayer, and warm conversation.",
                rsvp_enabled=True,
                is_featured=False,
                is_published=True,
            )
            Event.objects.create(
                title="Sanctuary Choir Open Rehearsal",
                slug="sanctuary-choir-open-rehearsal",
                category="Choir & Music",
                event_date=datetime(2027, 1, 7, 19, 30, tzinfo=dt_timezone.utc),
                end_time_label="7:30 PM – 9:00 PM",
                venue="Choir Loft",
                address="No. 2 Papa Alapo, Ogbomoso",
                lead_pastor="Music Ministry Team",
                admission_note="All Vocal Ranges Welcome",
                summary="Singers of all experience levels are invited to sit in on our Epiphany season rehearsal and hymn sing.",
                description="Open rehearsal and evening hymn sing in the main sanctuary. All vocal ranges and acoustic instruments are welcome.",
                rsvp_enabled=True,
                is_featured=False,
                is_published=True,
            )
            Event.objects.create(
                title="Newcomers Welcome Luncheon",
                slug="newcomers-welcome-luncheon",
                category="Fellowship",
                event_date=datetime(2027, 1, 10, 12, 15, tzinfo=dt_timezone.utc),
                end_time_label="12:15 PM – 1:45 PM",
                venue="Chapel Commons",
                address="No. 2 Papa Alapo, Ogbomoso",
                lead_pastor="Rev. Lindqvist & Pastor Okafor",
                admission_note="Complimentary Lunch Provided",
                summary="Meet Rev. Lindqvist and Pastor Okafor after the 11:00 AM service for lunch, parish stories, and Q&A.",
                description="Share a warm meal in the Chapel Commons, meet our pastoral team, and ask questions about church membership and community groups.",
                rsvp_enabled=True,
                is_featured=False,
                is_published=True,
            )
            Event.objects.create(
                title="Community Coat & Pantry Drive",
                slug="community-coat-and-pantry-drive",
                category="Outreach",
                event_date=datetime(2027, 1, 16, 9, 0, tzinfo=dt_timezone.utc),
                end_time_label="9:00 AM – 1:00 PM",
                venue="Sanctuary Courtyard",
                address="No. 2 Papa Alapo, Ogbomoso",
                lead_pastor="Mercy & Outreach Team",
                admission_note="Drop-off & Volunteer Sorting",
                summary="Drop off food pantry staples and clothing donations or join our sorting team serving local families.",
                description="Partner with our Mercy & Outreach team to collect, sort, and distribute pantry staples to households across Ogbomoso.",
                rsvp_enabled=True,
                is_featured=False,
                is_published=True,
            )
            Event.objects.create(
                title="Evening Vespers & Prayer",
                slug="evening-vespers-and-prayer",
                category="Worship",
                event_date=datetime(2027, 1, 19, 18, 30, tzinfo=dt_timezone.utc),
                end_time_label="6:30 PM – 7:15 PM",
                venue="Main Sanctuary",
                address="No. 2 Papa Alapo, Ogbomoso",
                lead_pastor="Pastoral Team",
                admission_note="Open to All",
                summary="Forty minutes of unhurried psalm singing, silent reflection, and intercessory prayer.",
                description="Step out of the busyness of the week for forty minutes of scripture reading, psalm singing, and guided intercessory prayer.",
                rsvp_enabled=True,
                is_featured=False,
                is_published=True,
            )

            EventRSVP.objects.create(
                event=ev1, full_name="Hannah Alvarez", email="hannah@example.org", guests_count=2, needs_nursery=True
            )
            EventRSVP.objects.create(
                event=ev1, full_name="Marcus & Elena Ortiz", email="m.ortiz@example.org", guests_count=4, needs_nursery=False
            )
            EventRSVP.objects.create(
                event=ev2, full_name="Samuel Adeyemi", email="samuel.a@example.org", guests_count=3, needs_nursery=False
            )

        if Announcement.objects.count() == 0:
            Announcement.objects.bulk_create(
                [
                    Announcement(
                        badge_label="HOLIDAY SCHEDULE",
                        title="Christmas Eve & New Year Office Hours",
                        body="Christmas Eve services will be held at 5:00 PM and 8:00 PM. The church office will observe quiet hours from Dec 26 through Jan 1.",
                        date_range_label="Dec 24 – Jan 2",
                        is_published=True,
                    ),
                    Announcement(
                        badge_label="VOLUNTEER NOTE",
                        title="Winter Hospitality Team Sign-ups",
                        body="Interested in greeting first-time visitors on Sunday mornings? Speak with Pastor Miriam Okafor in the Commons after service.",
                        date_range_label="Starting Jan 10",
                        is_published=True,
                    ),
                ]
            )

        if ContactMessage.objects.count() == 0:
            ContactMessage.objects.bulk_create(
                [
                    ContactMessage(
                        full_name="Hannah Alvarez",
                        email="hannah@example.org",
                        phone="(312) 555-0188",
                        topic="Plan a Sunday Visit",
                        message="Asking about nursery check-in for Dec 20 evening service.",
                        is_confidential=False,
                        is_read=False,
                    ),
                    ContactMessage(
                        full_name="David Kim",
                        email="david@example.org",
                        phone="(312) 555-0123",
                        topic="Prayer Request",
                        message="Confidential prayer for family recovery and strength this month.",
                        is_confidential=True,
                        is_read=False,
                    ),
                ]
            )

        self.stdout.write(self.style.SUCCESS("Seed data check complete."))
