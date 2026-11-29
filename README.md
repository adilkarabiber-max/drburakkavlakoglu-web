# Esviora Health Travel – Website & Admin Panel

Next.js (App Router, JavaScript) + Supabase (Frankfurt, `YOUR_PROJECT_REF`), deployed on Vercel (`fra1`).

## What's inside

| Area | Path | Notes |
| --- | --- | --- |
| Website (DE / TR / EN) | `/de`, `/tr`, `/en` | `/` redirects by browser language |
| Smart enquiry form | `/de/anfrage`, `/tr/basvuru`, `/en/enquiry` | 3 steps, treatment-specific questions, flag phone picker |
| Lead API | `POST /api/leads` | Validates, honeypot, inserts with service key |
| Admin panel | `/admin` | Supabase Auth login, dashboard, leads list & detail |
| SEO | `/sitemap.xml`, `/robots.txt` | hreflang alternates, FAQ + MedicalBusiness JSON-LD |
| 301 redirects | middleware | Reads `public.redirects` (old esney.de URLs) |

## Environment variables (Vercel → Settings → Environment Variables)

| Name | Where to find it | Public? |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | yes |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → API Keys → publishable (or legacy `anon`) key | yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → API Keys → secret (or legacy `service_role`) key | **no – server only** |
| `NEXT_PUBLIC_SITE_URL` | e.g. `https://esviora-web.vercel.app`, later the real domain | yes |
| `NEXT_PUBLIC_WHATSAPP` | International number without `+`, e.g. `905xxxxxxxxx` | yes |

## Roles

`profiles.role`: `admin`, `coordinator` (sees leads), `editor` (content only). New users have no role and see nothing until an admin assigns one.

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```
