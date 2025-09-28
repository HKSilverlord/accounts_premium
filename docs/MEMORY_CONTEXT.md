# Project Memory - My E-commerce

This document captures the working memory for the project so future edits are fast and consistent. Keep it short, actionable, and updated.

## TL;DR
- Stack: Next.js 14 (App Router) + React 18 + TypeScript + TailwindCSS
- Data: Static JSON at `src/data/products.json` (scraped + manual)
- Images: Prefer local under `public/images/`; remote from `xomkey.com` allowed via Next config
- Buy flow: Zalo/Messenger modal; `/api/track-click` persists events to Supabase when configured (otherwise no-op)
- Scripts: `npm run dev`, `npm run build`, `npm run start`, `npm run scrape:xomkey`, `npm run data:normalize-categories`
- Env (optional): `NEXT_PUBLIC_ZALO_LINK`, `NEXT_PUBLIC_MESSENGER_LINK`, `NEXT_PUBLIC_SITE_URL`, Supabase keys

## Structure
- `src/app/` – App routes
  - `page.tsx` – home listing with search/sort
  - `p/[id]/page.tsx` – product detail (SSG via `generateStaticParams`)
  - `api/products/route.ts` – serves JSON products
  - `api/track-click/route.ts` – accepts click events and writes to Supabase (falls back to no-op)
- `src/components/` – UI (Header, Footer, ProductGrid, ProductCard, PlatformModal, controls, pagination)
- `src/data/products.json` – product source of truth
- `src/lib/` – `utils.ts` (formatPrice), `constants.ts` (env), `supabase.ts` (lazy admin client)
- `src/types/` – `Product`, `ClickData`
- `public/` – static assets, `images/xomkey/*`, `placeholder.svg`

## Current Features
- Product grid with search + price sort (URL-synced state)
- Category chips use curated taxonomy (AI Tools, Streaming & Media, etc.)
- Client-side pagination with page-size controls on the product grid
- Detail page with large image, price, “Mua Ngay” modal
- Filters, sorting, and pagination sync to the URL for shareable views
- Zalo/Messenger redirect with Supabase-backed click tracking (graceful fallback when disabled)
- Static generation for product pages

## Scraping
- Script: `scripts/scrape-xomkey.js`
  - Starts at `https://xomkey.com/`, polite crawl, PAGE_LIMIT=200 default
  - Detects product pages via JSON-LD Product or OG + price heuristics
  - Extracts: name, price (VND), first image, source URL
  - Downloads images to `public/images/xomkey/` when possible; otherwise keeps remote URL
  - Dedupes by `name|price`; writes `src/data/products.json`
- Run: `npm run scrape:xomkey`
- After scraping, run `npm run data:normalize-categories` to reapply category heuristics.
- Notes: Intended for personal/educational use; respect site terms/robots. Verify content ownership before publishing.

## Decisions & Conventions
- Use static JSON for simplicity and fast SSG; Supabase only stores click analytics
- Tailwind for styling; minimal custom CSS
- Path alias `@/*` used throughout
- TypeScript strict; avoid `any`

## Env & Config
- `.env.local` (optional)
  - `NEXT_PUBLIC_ZALO_LINK` (default `https://zalo.me/`)
  - `NEXT_PUBLIC_MESSENGER_LINK` (default `https://m.me/`)
  - `NEXT_PUBLIC_SITE_URL` (default `http://localhost:3000`)
  - `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` (enables click persistence)
  - `SUPABASE_CLICKS_TABLE` (optional override; default `click_events`)
- `next.config.mjs` allows remote images from `xomkey.com`

## Runbook
- Dev: `npm run dev` → open listed localhost port
- Build: `npm run build` (SSG product pages)
- Start: `npm start`
- Update data: run scraper, review `src/data/products.json`, commit
- Add manual product: append to JSON with unique `id`, local image path

## Known Limitations
- Limited product fields (description often blank from scrape)
- No breakpoint-aware layout tweaks for pagination controls yet
- Styling is generic (not a pixel-perfect clone)
- No reporting UI for Supabase analytics yet

## Next Steps (Backlog)
- Infinite scroll (optional)
- Supabase analytics dashboard / reporting
- Theming to match xomkey look & feel
- Image optimization via Cloudinary (optional)
- Basic SEO: metadata, OpenGraph per product
- Price range filters

## Changelog (recent)
- Scaffolded Next.js app with Tailwind
- Built grid, modal, detail page; added search/sort
- Added scraper; imported ~74 products; saved images locally where possible
- Whitelisted remote images; SSG detail routes
- Added curated categories, pagination, URL-synced filters, and Supabase click persistence

Keep this file updated after meaningful changes.

## User Notes (2025-08-28)
- Defer implementation (to do later):
  - Price range filters
  - Theme adjustments to more closely match xomkey.com
  - Supabase analytics dashboard / metrics view
- Current MVP is acceptable for now; revisit to build a fuller clone later.
- Suggested resume order: rescrape data → analytics dashboard → theming/filters.
