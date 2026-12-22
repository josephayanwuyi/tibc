# TIBC / Covenant Chapel — Full-Stack Church Website

Complete React + Vite + Tailwind CSS frontend and Python + Django + Django REST Framework backend with PostgreSQL and Cloudinary media integration.

## Project Structure

- `backend/` — Django 5 + DRF project (`accounts`, `content`, `sermons`, `events`)
- `frontend/` — React 18 + Vite + Tailwind CSS v3 SPA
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

## Key Routes

- Public Website: `/`, `/about`, `/sermons`, `/sermons/:slug`, `/events`, `/events/:slug`, `/contact`, `/give`
- Protected Admin Dashboard: `/admin/login`, `/admin`, `/admin/sermons`, `/admin/events`, `/admin/announcements`, `/admin/messages`, `/admin/content`

## Testing

```powershell
cd backend
.\.venv\Scripts\python.exe manage.py test content
```
