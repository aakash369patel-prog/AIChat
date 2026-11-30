# SEO guide — Jakzen AI

Use this when updating copy, ads, or store listings. Replace `https://your-domain.com` in `robots.txt`, `sitemap.xml`, and `VITE_SITE_URL` before production.

## Primary keywords (high volume)

| Keyword | Why it matters |
|--------|----------------|
| ai chatbot | Core head term; pair with **Jakzen AI** in titles |
| ai chat / ai chat online | Strong free-trial intent |
| gemini ai chat | Matches your Gemini stack |
| conversational ai | B2B / platform positioning |
| jakzen ai | Branded discovery |

## Winnable long-tail (2026)

| Keyword | Fit for this project |
|--------|----------------------|
| ai chat subscription inr | Starter / Pro / Team billing |
| ai saas india | INR + invoice story |
| enterprise ai chatbot | Team tier |
| ai image generator + chat | Pro & Team |
| download subscription invoice | PDF invoices on Profile / Plans |
| ai chat password reset | Forgot / reset routes |

## Meta copy (live in `index.html` + `src/seo/config.js`)

**Title (home):** `Jakzen AI — Free AI Chatbot & Gemini Assistant Online`

**Meta description:**  
*Jakzen AI — Gemini-powered AI chat online. Free trial prompts, saved conversations, INR Starter/Pro/Team plans, PDF subscription invoices, and AI images on Pro.*

## Structured data

- **SPA runtime:** `src/seo/structuredData.js` + `usePageSeo.js` inject JSON-LD on `/`, login, register, forgot-password.
- **Private routes** (`/account`, `/plans`, `/reset-password`, `/admin`): `noindex, nofollow` — not in sitemap.

## Technical checklist

1. Set `VITE_SITE_URL=https://your-production-domain.com` in `frontend/.env`
2. Replace domain in `public/robots.txt`, `public/sitemap.xml`, and initial `index.html` canonical/OG URLs (SPA updates canonical at runtime from `VITE_SITE_URL`)
3. Add `public/og-image.png` (1200×630) and keep `defaultOgImagePath` in `src/seo/config.js` pointed at it
4. Submit sitemap in [Google Search Console](https://search.google.com/search-console)
5. For strongest SPA ranking: add prerender or a static marketing page — crawlers still benefit from `index.html` graph + per-route meta

## AI search (ChatGPT, Perplexity, Google AI Overviews)

- Lead with **what it is** (Gemini chat SaaS), **who it’s for** (solo → team), **outcome** (chat + optional images + INR billing).
- One intent per URL: home = product, `/register` = free signup, `/login` = returning users. Pricing copy targets `/plans` (noindex but shared for logged-in users).