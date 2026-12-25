# AGENTS.md

## Scope
- Smart Profile Management System (`Iron-Mark/Hackathon-Smart-Profile-Management-System`, active branch `dev`, production branch `main`, live GitHub Pages demo `https://iron-mark.github.io/Hackathon-Smart-Profile-Management-System/`).
- Follow root `C:\Codes Local\AGENTS.md` first, then this file.

## Environment / Stack
- React `18.3.1` + Vite `8.4.4` (`vite-plugin-pwa`) + Tailwind CSS v4 (`@tailwindcss/vite`) + Clerk (`@clerk/react`) + Vitest `5.1.2` + Playwright `1.66.0`, Node `26.x`, npm (`package-lock.json`), `Dockerfile`.

## Key Commands
- `npm run dev` — start Vite dev server
- `npm run build` — run `check-env`, `tsc -b`, `vite build`, and `copy-404`
- `npm run lint` — run linter
- `npm test` — run Vitest suite
- `npm run security:scan` — scan for secrets/security issues
- `npm run seo:check` — validate SEO metadata/assets
- `npm run links:check` — validate internal/output links
- `npm run preview` — preview production build
- `npm run preview:pages` — preview GitHub Pages base-path build

## Branch & CI Policy
- Open feature, docs, and maintenance PRs against `dev` (squash-merged).
- `dev -> main` promotions are merge-only (never squash or delete `dev`); back-sync `main` to `dev` via `sync/main-to-dev-*` branches.
- Required checks on both `dev` and `main` are `build (26.x)`, `analyze`, and `route-policy`.

## Secrets / Env
- Reference `.env.example` for Clerk publishable/frontend environment variable names. Never print or commit secrets.

Refreshed 2026-12-25.
