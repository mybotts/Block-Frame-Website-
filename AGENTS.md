# BlockFrame Labs Website — Agent Instructions

**Canonical Reference:** Read [BLOCKFRAME_LABS_COMPANY_REFERENCE.md](./BLOCKFRAME_LABS_COMPANY_REFERENCE.md) first for the complete company overview, brand voice, design tokens, Notion CMS architecture, API routes, and product catalog.

## Quick Workspace Orientation
- **This Repository (`D:\BlockFrame\website`):** Next.js 16.2.1 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS v4, Three.js (`three`), Framer Motion, Notion CMS (`@notionhq/client`), Kit v4 newsletter sync.
- **GitHub Remote:** `https://github.com/mybotts/Block-Frame-Website-.git` (`origin/main` auto-deploys live to `https://www.blockframe.cloud` via Vercel behind Cloudflare).
- **Related Laptop Folders:**
  - `D:\BlockFrame\` — Brand assets (`Logo/`, `BlockFrame Labs Brandbook.pdf`)
  - `D:\Codex\Blockframe-Labs-Production\README_START_HERE.md` — HyperFrames video production workflows & assets
- **Google Drive Shared Knowledge:** Folder `BlockFrame Labs Knowledge` holds the synced overview for cloud agents (Muse, Clawdbot, etc.).

## Commands
```bash
npm run dev -- -p 3101          # Local dev server on port 3101
npx eslint <files-you-edited>     # Check your changed files cleanly (repo-wide `npm run lint` has pre-existing legacy errors)
npm run build                     # Production TypeScript + Next.js build verification (required before commit/push)
```

- **Local Env Note:** `npm run build` succeeds even without `.env.local` (blog queries safely fall back when `NOTION_POSTS_DB_ID` is absent locally). If an agent needs live Notion posts during `npm run dev`, create a local `.env.local` (which is gitignored via `.env*`).

- **Windows Git Note:** Local `.git/config` uses `http.sslbackend = openssl` to avoid Windows Schannel stalls during `git fetch`/`pull`/`push`. Keep this setting intact.
- **No Secrets in Repo or Drive:** Never commit `.env*` files, Notion tokens, API keys, or SSH credentials. Environment variables live on Vercel and the VPS `.env.local` only.

## Operational Boundaries (Important)
1. **You CAN:** Read the codebase and local BlockFrame folders, write/edit code, run `npm run lint` and `npm run build`, commit cleanly, and push to `origin main` (which auto-deploys via Vercel) when completing a requested change.
2. **ASK Sergeo BEFORE:** Touching the VPS server (`76.13.255.164`), restarting VPS services, modifying `.env*` files, deleting files/databases, or incurring paid API/media costs.
3. **Design & Copy Rules:**
   - Warm studio theme: `#06070a` dark / `#f5f6f8` light backgrounds, amber accents (`#f0a44a` dark, `#9a5a08` light; keep `.light .vf-btn` white text `#ffffff`), upright `Inter` typography (plus `Lora` editorial accents).
   - Keep `Reveal` / overlay `z-index` layering safe (global nav `z-50`).
   - Copy: Video studio first (*"Video that does the selling."*), label *Client work* vs. *Spec* clearly, say **"AI systems and services"** in general agency prose, and **do not use em dashes** (`—`) in prose.
4. **Keep Knowledge Synced:** Whenever you ship significant changes (new routes, services, products, credentials, analytics, CMS behavior), update `BLOCKFRAME_LABS_COMPANY_REFERENCE.md` in the same commit and remind Sergeo (or update Google Drive `BlockFrame Labs Knowledge` if Drive CLI access is available and approved) so cloud agents stay aligned.
