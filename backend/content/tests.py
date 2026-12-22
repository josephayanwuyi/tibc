import io
from datetime import date, datetime, timezone as dt_timezone

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from PIL import Image
from rest_framework import status
from rest_framework.test import APITestCase

from content.models import Announcement, ContactMessage, SiteSettings
from events.models import Event
from sermons.models import Sermon

User = get_user_model()


def _make_test_image(name="test.png", fmt="PNG"):
    buf = io.BytesIO()
    Image.new("RGB", (120, 90), color=(126, 51, 29)).save(buf, format=fmt)
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type=f"image/{fmt.lower()}")


class ChurchApiIntegrationTests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="pastor@tibc.org",
            email="pastor@tibc.org",
            password="SecureTestPassword123!",
            first_name="Thomas",
            last_name="Lindqvist",
            is_staff=True,
            is_superuser=True,
        )
        self.regular_user = User.objects.create_user(
            username="member@tibc.org",
            email="member@tibc.org",
            password="MemberPassword123!",
            is_staff=False,
        )
        SiteSettings.get_solo()
        self.pub_sermon = Sermon.objects.create(
            title="Published Sermon",
            preacher="Rev. Thomas",
            series="Psalms",
            scripture_reference="Psalm 46",
            sermon_date=date(2026, 12, 13),
            youtube_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ",
            summary="A published sermon summary.",
            is_published=True,
            is_featured=True,
        )
        self.draft_sermon = Sermon.objects.create(
            title="Draft Sermon",
            preacher="Rev. Thomas",
            series="Psalms",
            scripture_reference="Psalm 23",
            sermon_date=date(2026, 12, 20),
            youtube_url="https://youtu.be/M7lc1UVf-VE",
            summary="Should remain hidden from public.",
            is_published=False,
        )
        self.pub_event = Event.objects.create(
            title="Candlelight Worship",
            category="Worship",
            event_date=datetime(2026, 12, 20, 19, 0, tzinfo=dt_timezone.utc),
            venue="Main Sanctuary",
            description="Evening worship service.",
            is_published=True,
        )
        self.draft_event = Event.objects.create(
            title="Private Planning Retreat",
            category="General",
            event_date=datetime(2026, 12, 28, 10, 0, tzinfo=dt_timezone.utc),
            venue="Chapel Office",
            description="Internal draft event.",
            is_published=False,
        )
        self.pub_notice = Announcement.objects.create(
            title="Sunday Schedule",
            body="Services at 9 AM and 11 AM.",
            is_published=True,
        )
        self.draft_notice = Announcement.objects.create(
            title="Internal Notice",
            body="Draft notice.",
            is_published=False,
        )

    def _login_admin(self):
        res = self.client.post(
            "/api/auth/login/",
            {"email": "pastor@tibc.org", "password": "SecureTestPassword123!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        token = res.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        return res.data

    def test_public_endpoints_only_return_published_content(self):
        sermons = self.client.get("/api/sermons/")
        self.assertEqual(sermons.status_code, status.HTTP_200_OK)
        titles = [s["title"] for s in sermons.data["results"]]
        self.assertIn("Published Sermon", titles)
        self.assertNotIn("Draft Sermon", titles)

        events = self.client.get("/api/events/")
        self.assertEqual(events.status_code, status.HTTP_200_OK)
        ev_titles = [e["title"] for e in events.data["results"]]
        self.assertIn("Candlelight Worship", ev_titles)
        self.assertNotIn("Private Planning Retreat", ev_titles)

        notices = self.client.get("/api/announcements/")
        self.assertEqual(notices.status_code, status.HTTP_200_OK)
        n_titles = [n["title"] for n in notices.data]
        self.assertIn("Sunday Schedule", n_titles)
        self.assertNotIn("Internal Notice", n_titles)

    def test_admin_endpoints_reject_unauthenticated_and_non_staff(self):
        for url in [
            "/api/admin/dashboard/",
            "/api/admin/sermons/",
            "/api/admin/events/",
            "/api/admin/announcements/",
            "/api/admin/messages/",
            "/api/admin/site-content/",
        ]:
            res = self.client.get(url)
            self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        res = self.client.post(
            "/api/auth/login/",
            {"email": "member@tibc.org", "password": "MemberPassword123!"},
            format="json",
        )
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_public_rsvp_and_contact_submission(self):
        rsvp_res = self.client.post(
            f"/api/events/{self.pub_event.slug}/rsvp/",
            {
                "full_name": "Grace Adeola",
                "email": "grace@example.com",
                "guests_count": 3,
                "needs_nursery": True,
            },
            format="json",
        )
        self.assertEqual(rsvp_res.status_code, status.HTTP_201_CREATED)

        contact_res = self.client.post(
            "/api/contact/",
            {
                "full_name": "Samuel Bello",
                "email": "samuel@example.com",
                "phone": "08030001111",
                "topic": "Plan a Sunday Visit",
                "message": "Looking forward to visiting this Sunday morning.",
                "is_confidential": False,
            },
            format="json",
        )
        self.assertEqual(contact_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 1)

    def test_admin_crud_sermon_event_upload_and_messages(self):
        self._login_admin()

        # Create sermon with YouTube URL + thumbnail upload
        sermon_res = self.client.post(
            "/api/admin/sermons/",
            {
                "title": "Walking in Grace",
                "preacher": "Pastor Miriam Okafor",
                "series": "Grace",
                "scripture_reference": "Ephesians 2:8",
                "sermon_date": "2026-12-14",
                "youtube_url": "https://youtu.be/aqz-KE-bpKQ",
                "summary": "Grace teaching.",
                "is_published": True,
                "thumbnail": _make_test_image("thumb.png"),
            },
            format="multipart",
        )
        self.assertEqual(sermon_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(sermon_res.data["youtube_video_id"], "aqz-KE-bpKQ")
        self.assertTrue(bool(sermon_res.data["thumbnail_url"]))

        # Create event with image upload (persists image_url in DB)
        event_res = self.client.post(
            "/api/admin/events/",
            {
                "title": "New Year Praise Night",
                "category": "Worship",
                "event_date": "2026-12-31T22:00:00Z",
                "venue": "Main Sanctuary",
                "description": "Watchnight service at TIBC.",
                "is_published": True,
                "image": _make_test_image("event.png"),
            },
            format="multipart",
        )
        self.assertEqual(event_res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(bool(event_res.data["image_url"]))

        # Invalid image upload rejected
        bad_file = SimpleUploadedFile("bad.txt", b"not an image", content_type="text/plain")
        bad_res = self.client.post(
            "/api/admin/upload-image/",
            {"image": bad_file, "folder": "events"},
            format="multipart",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)

        # Dashboard stats check
        dash_res = self.client.get("/api/admin/dashboard/")
        self.assertEqual(dash_res.status_code, status.HTTP_200_OK)
        self.assertEqual(dash_res.data["stats"]["published_sermons"], 2)
