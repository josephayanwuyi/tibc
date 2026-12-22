# Build Status — TIBC Church Website

## Completed

- **Figma Design Extraction & Assets**: Inspected Desktop, Tablet, and Mobile frames (`Homepage`, `About Us`, `Sermons`, `Sermon Detail`, `Events`, `Event Detail`, `Contact`, `Give & Donations`, and `Admin` portal) and downloaded all 66 static Figma assets into `frontend/src/assets/`.
- **Backend Architecture (`backend/`)**:
  - `config/`: Environment-driven Django settings (`DATABASE_URL` / `DB_*` PostgreSQL primary, CORS/CSRF, SimpleJWT, DRF pagination, Cloudinary + configurable external `MEDIA_ROOT` fallback).
  - `accounts/`: Staff-only JWT login (`/api/auth/login/`), logout token blacklist (`/api/auth/logout/`), refresh (`/api/auth/refresh/`), and `/api/auth/me/`. No public admin registration.
  - `sermons/`: `Sermon` model with YouTube URL validation, automatic video ID & embed URL extraction, thumbnail upload support, public published-only read endpoints with search/series filter/pagination, and protected admin CRUD + publish toggle.
  - `events/`: `Event` and `EventRSVP` models with `image_url` + `image_public_id` persisted in DB (Cloudinary upload & cleanup), category/search filters, `.ics` calendar download, public RSVP submission, and protected admin CRUD + RSVP viewer.
  - `content/`: `SiteSettings`, `ServiceSchedule`, `Pastor`, `GivingAccount`, `Announcement`, and `ContactMessage` models, public homepage/site-content/contact APIs, and protected admin dashboard stats, content management, announcement CRUD, and message inbox management.
  - Management command `seed_data` for church settings, schedules, pastors, giving accounts, sermons, events, RSVPs, announcements, messages, and env-configured admin user.
- **Frontend (`frontend/`)**:
  - Public pages: `HomePage`, `AboutPage`, `SermonsPage`, `SermonDetailPage` (YouTube iframe embed), `EventsPage`, `EventDetailPage` (live RSVP + `.ics` export), `ContactPage` (live contact/prayer form), `GivePage` (copyable account details + interactive pledge guide).
  - Admin pages: `AdminLoginPage`, `AdminDashboardPage`, `AdminSermonsPage`, `AdminEventsPage`, `AdminAnnouncementsPage`, `AdminMessagesPage`, `AdminSiteContentPage` behind `ProtectedRoute`.
  - Responsive mobile, tablet, and desktop layouts using Tailwind CSS and Figma palette/typography.

- **Subdomain Frontend Architecture & Mobile Fixes (Dec 2026)**:
  - Organized `frontend/src/` into three app folders (`main-site/`, `admin/`, `bookstore/`) plus `shared/` (`assets/`, `components/`, `context/`, `lib/`) with hostname-based routing in `App.jsx` preserving one Vite build and one Django backend.
  - Added SPA rewrite configs (`frontend/vercel.json`, `frontend/public/_redirects`) and documented DNS/CORS/CSRF env vars in `.env.example`, `frontend/.env.example`, and `README.md`.
  - Redid mobile responsiveness fixes in `main-site/pages/HomePage.jsx` (preserving user copy edits and removing the broken `sm`/`leading-[6px]` classes), `main-site/components/GiveBanner.jsx`, and `main-site/pages/AboutPage.jsx` (`aspect-[4/5] object-cover object-top` on mobile pastor portraits, `150x180` desktop unchanged).

## Verification & Remaining External Infrastructure

- **PostgreSQL**: PostgreSQL server binary (`psql`/`postgres`) is not running on port 5432 in the local machine environment (only `C:\Program Files\PostgreSQL\18\data` exists). Migrations, `seed_data`, Django integration tests, and full-stack live runtime verification were executed with `USE_SQLITE=True` as a local dev fallback. Once PostgreSQL 18 is running and `.env` is populated with `DB_NAME`/`DB_USER`/`DB_PASSWORD` (or `DATABASE_URL`), run `python manage.py migrate && python manage.py seed_data`.
- **Cloudinary**: Backend upload pipeline (`backend/config/media_storage.py`) is implemented with `cloudinary.uploader.upload` and automatic cleanup via `image_public_id`, persisting `image_url` in the database. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in `.env` to activate live Cloudinary storage; otherwise uploads safely store to configurable external `DJANGO_MEDIA_ROOT` outside the repository.
