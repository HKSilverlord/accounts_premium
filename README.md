My E-commerce (Next.js + Tailwind)

Overview
- Simple product showcase that routes buyers to Zalo/Messenger.
- Product data lives in `src/data/products.json`.
- Click tracking posts to `/api/track-click` and persists to Supabase when configured (falls back silently when disabled).
- Filters, sorting, and pagination sync to the URL for shareable catalogue views.

Getting Started
1) Install deps
   npm install

2) Create `.env.local` (optional; defaults provided)
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_ZALO_LINK=https://zalo.me/your-number
   NEXT_PUBLIC_MESSENGER_LINK=https://m.me/your-page
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   SUPABASE_CLICKS_TABLE=click_events   # optional override (default: click_events)

3) Run dev server
   npm run dev

Helpful Scripts
- npm run scrape:xomkey           # refresh product catalogue via crawler
- npm run data:normalize-categories  # reapply curated category taxonomy after scraping

Project Structure
- src/app: App router, pages and API routes
- src/components: UI components (Header, ProductGrid, Modal, pagination, filters)
- src/data: Products JSON
- src/lib: Utilities (`constants`, `supabase` helpers)
- src/types: TypeScript types

Customization
- Edit `src/data/products.json` to add/remove products.
- Update platform links via `.env.local`.
- Tweak Supabase table/keys with the env vars above.

Notes
- Image URLs can be local (under `public/`) or remote; the Next.js image config whitelists xomkey.com.
- When Supabase credentials are absent, click tracking still responds `200` but no row is stored.
