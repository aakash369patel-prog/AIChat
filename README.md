# AI Chat Board

Full-stack chat application: **React (Vite) + Laravel API + MySQL + Gemini (OpenAI fallback) + Sanctum + Axios + Tailwind CSS**.

## Project structure

| Path | Purpose |
|------|---------|
| `backend/` | Laravel REST API, Gemini/OpenAI integration, Sanctum auth |
| `frontend/` | React SPA (ChatGPT-style UI) |

## Prerequisites

- PHP 8.2+ and Composer
- Node.js 18+
- MySQL (XAMPP MySQL is fine)
- [Google AI Studio](https://aistudio.google.com/apikey) API key for Gemini

## Step 1 — MySQL database

```sql
CREATE DATABASE ai_chat_board CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

## Step 2 — Laravel backend

```powershell
cd c:\xampp\htdocs\AIChat\backend
```

Edit `.env`:

- Set `DB_*` for your MySQL user/password
- Set `GEMINI_API_KEY=your_key_here`
- Optional: `OPENAI_API_KEY` for admin-configured fallback
- `FRONTEND_URL` must match your Vite URL (password reset emails)
- `FREE_PROMPT_LIMIT`, `STARTER_CHAT_LIMIT`, `BILLING_MARKUP_PERCENT` as needed

```powershell
php artisan migrate
php artisan db:seed
php artisan storage:link
php artisan serve
```

API base: `http://localhost:8000/api`

### Demo users (`php artisan db:seed`)

Password for all seeded accounts: `Demo@1234`

| Email | Role |
|-------|------|
| `admin@aichat.local` | Admin + Pro |
| `demo@aichat.local` | Free |
| `starter@aichat.local` | Starter |
| `pro@aichat.local` | Pro |

### Main API (Sanctum Bearer token)

| Method | Endpoint | Auth |
|--------|----------|------|
| POST | `/api/register`, `/api/login` | No |
| POST | `/api/forgot-password`, `/api/reset-password` | No |
| POST | `/api/logout` | Yes |
| GET | `/api/me` | Yes |
| GET/PATCH | `/api/account` | Yes |
| GET | `/api/usage` | Yes |
| GET/POST | `/api/billing/plans`, `subscribe`, `cancel` | Yes |
| CRUD | `/api/conversations` | Yes |
| POST | `/api/conversations/{id}/messages` | Yes (JSON or multipart + `attachment`) |
| Admin | `/api/admin/*` | Yes + `is_admin` |

AI keys are managed in Laravel (`.env` or admin **AI credentials**). The React app never receives provider API keys.

## Step 3 — React frontend

```powershell
cd c:\xampp\htdocs\AIChat\frontend
npm install
```

Copy `.env.example` to `.env` (`VITE_API_URL`, optional `VITE_SITE_URL`).

```powershell
npm run dev
```

Open: `http://localhost:5173`

### App routes

| Path | Purpose |
|------|---------|
| `/` | Chat (guest can browse; sign-in required to send) |
| `/login`, `/register` | Auth |
| `/forgot-password`, `/reset-password` | Password reset |
| `/account` | User profile & password |
| `/plans` | Billing (demo checkout) |
| `/admin` | Admin panel (admins only) |

## Free tier & billing

- **Free**: `FREE_PROMPT_LIMIT` (default 3) — lifetime prompt count.
- **Starter**: monthly prompt window from `subscribed_at` (rolling month), capped by `STARTER_CHAT_LIMIT`, no images.
- **Pro / Team**: unlimited chat + images (Team copy matches Pro until multi-seat ships).
- Demo subscribe: `POST /api/billing/subscribe` (no Razorpay/Stripe yet).
- Cancel: `POST /api/billing/cancel` or UI on `/plans`.

## Password reset (local)

With `APP_DEBUG=true`, `POST /api/forgot-password` returns a `reset_url` in the JSON response for convenience. In production, users receive an email (`MAIL_*` config) linking to `/reset-password`.

## Troubleshooting

- **502 / Gemini errors**: Check keys and models (`GEMINI_MODEL`, `GEMINI_IMAGE_MODEL`).
- **CORS**: `CORS_ALLOWED_ORIGINS` in backend `.env`.
- **401 / deactivated**: Clear `localStorage` `auth_token` and sign in again.

## Security notes

- Provider API keys stay in Laravel only.
- Inactive users are blocked at login and on API calls (`active` middleware).