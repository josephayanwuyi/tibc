# TIBC — Full-Stack Church Website

Complete React + Vite + Tailwind CSS frontend and Python + Django + Django REST Framework backend with PostgreSQL and Cloudinary media integration.

## Project Structure

- `backend/` — Django 5 + DRF project (`accounts`, `content`, `sermons`, `events`)
- `frontend/` — React 18 + Vite + Tailwind CSS v3 SPA organized into three app folders sharing one build and API:
  - `frontend/src/main-site/` — Public church website (`MainSiteApp.jsx`, `components/`, `pages/`)
  - `frontend/src/admin/` — Admin portal (`AdminApp.jsx`, `components/`, `pages/`)
  - `frontend/src/bookstore/` — Bookstore portal (`BookstoreApp.jsx`, `pages/`)
  - `frontend/src/shared/` — Shared `components/`, `context/`, `lib/`, and `assets/`
- `docs/BUILD_STATUS.md` — Implementation progress and environment notes
- `.env.example` — Root environment variable template

## Prerequisites

- Python 3.12+
- Node.js 20+
- PostgreSQL 15+ (configured as primary database)
- Cloudinary account (for event image & sermon thumbnail uploads)

## Backend Setup

1. Copy `.env.example` to `.env` (or `backend/.env`) and configure PostgreSQL, `DJANGO_SECRET_KEY`, `CLOUDINARY_*`, and initial `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
2. Activate the virtual environment and install dependencies:
   ```powershell
   cd backend
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
3. Run database migrations and seed initial church data:
   ```powershell
   python manage.py migrate
   python manage.py seed_data
   ```
   *(If testing locally without a running PostgreSQL server, set `USE_SQLITE=True` in `.env`.)*
4. Start the Django server:
   ```powershell
   python manage.py runserver 8000
   ```

## Frontend Setup

1. Copy `frontend/.env.example` to `frontend/.env` if customizing `VITE_API_BASE_URL` (Vite proxies `/api` and `/media` to `http://127.0.0.1:8000` in development).
2. Install dependencies and run the dev server:
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

## Key Routes & Subdomain Architecture

One frontend deployment serves three hostname-based experiences backed by the same Django API (`VITE_API_BASE_URL`):

- **Main website** (`www.yourchurch.com` / `localhost:5173`): `/`, `/about`, `/sermons`, `/sermons/:slug`, `/events`, `/events/:slug`, `/contact`, `/give`
- **Admin portal** (`admin.yourchurch.com` / `admin.localhost:5173`): `/login`, `/`, `/sermons`, `/events`, `/announcements`, `/messages`, `/content` (with legacy `/admin/*` redirects; bare `localhost:5173/admin/*` fallback remains supported locally when `VITE_ADMIN_SITE_URL` is unset)
- **Bookstore** (`bookstore.yourchurch.com` / `bookstore.localhost:5173`): `/` (independent bookstore portal entry connected to shared site content)

### Deployment Checklist for Subdomains

1. Add `www.yourchurch.com`, `admin.yourchurch.com`, and `bookstore.yourchurch.com` to the same frontend hosting project (HTTPS enabled automatically by Vercel / Netlify / Render).
2. Add DNS `CNAME` records pointing `admin` and `bookstore` (and `www`) to your frontend host's target.
3. SPA fallback rewrites are included in `frontend/vercel.json` (Vercel) and `frontend/public/_redirects` (Netlify / Cloudflare Pages / Render Static Site).
4. Set backend `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` to include `https://www.yourchurch.com`, `https://yourchurch.com`, `https://admin.yourchurch.com`, and `https://bookstore.yourchurch.com`.
5. Optionally set `VITE_MAIN_SITE_URL`, `VITE_ADMIN_SITE_URL`, and `VITE_BOOKSTORE_SITE_URL` in the frontend host environment variables.

## Testing

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py test content
```
