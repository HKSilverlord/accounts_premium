# Contributing

Thanks for contributing! This project aims to stay simple and fast.

## Workflow
- Create a topic branch for your change.
- Keep PRs small and focused.
- Update `docs/MEMORY_CONTEXT.md` if behavior or structure changes.

## Code Style
- Next.js App Router + React 18 + TypeScript (strict)
- TailwindCSS for styling; keep classes readable
- Path alias `@/*` for imports
- No unused abstractions; prefer small focused components

## Testing
- Manual: run `npm run dev` and test flows
- Build: ensure `npm run build` succeeds without type errors

## Data
- Source of truth: `src/data/products.json`
- Prefer images from `public/images/` when available
- Run `npm run scrape:xomkey` to refresh scraped data; review diff

## Commits
- Imperative tense, concise summary
- Group related file changes together

## Security & Legal
- Do not commit secrets
- Scraping output intended for development/testing; ensure you have rights before publishing any copied content
