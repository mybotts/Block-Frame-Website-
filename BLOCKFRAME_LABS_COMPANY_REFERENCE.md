# BlockFrame Labs — Central Company & Website Reference

**Last Updated:** 2026-12-05  
**Audience:** All BlockFrame Labs cloud agents (e.g., Muse, Clawdbot), local coding agents (Claude Code, Codex, Cursor, Windsurf, OpenCode, Antigravity), and server/team agents (Daniel, Roy, Hans, Rex, SEO Consultant, Michael).  
**Purpose:** Single authoritative source of truth for what BlockFrame Labs is, how the website works, brand voice and design rules, local folder paths, and safe workflow guidelines.

> **Security Rule:** Never store API tokens, passwords, private keys, or `.env` values in this document or in Google Drive. Only secret variable *names* are documented here.

---

## 1. Company Overview

- **Company Name:** BlockFrame Labs
- **Positioning:** Practical AI agency building working AI systems and services, web platforms, and content pipelines for teams that want measurable results rather than prototypes or slide decks.
- **Tagline:** "AI systems and services that do real work." (Site meta title: `BlockFrame Labs | Architecting Autonomy`)
- **Founder / CEO:** Sergeo Ndonwi
- **Primary Website:** `https://www.blockframe.cloud` (canonical host `www.blockframe.cloud`)
- **Contact Email:** `contact@blockframe.cloud` (Personal portfolio inquiries: `contactsergeo@gmail.com`)
- **Booking Link:** `https://calendly.com/blockframemedia/30min`
- **GitHub Repository:** `https://github.com/mybotts/Block-Frame-Website-`
- **Methodology ("Audit. Productize. Deploy."):**
  1. **Audit your workflow** — Map real manual bottlenecks and where automation fits without sacrificing quality.
  2. **Productize the solution** — Package repeatable systems with clear inputs, outputs, and pricing instead of fragile one-off scripts.
  3. **Deploy and validate** — Connect directly to real client tools and data, measure performance, and iterate.
  4. **Operate or hand off** — Either manage the system ongoing or hand over full documentation and ownership.

---

## 2. Brand Voice & Visual Identity

### Voice & Copywriting Rules
- **Core values:** Practicality, Reliability, Transparency, Efficiency.
- **Tone:** Pragmatic, direct, technical, authoritative, client-first, zero hype fluff.
- **Required terminology:** Use **"AI systems and services"** in public marketing copy instead of "AI agents" (unless specifically describing an agentic product name like Voice Agent or Social Agent).
- **Formatting rule:** **No em dashes** (`—`) in prose marketing copy; use commas or rephrase cleanly.

### Visual Identity & Design Tokens
- **Brandbook (`D:\BlockFrame\BlockFrame Labs Brandbook.pdf`):**
  - Core Brandbook Palette: Jet Black `#050507`, Pure White `#FFFFFF`, Cyan Blue `#00F0FF`.
  - Logo Rules: Minimum 50 px clear space on every side; minimum display width `128 px` (`1.33 in`).
- **Live Website Theme (`src/app/globals.css` & `src/app/layout.tsx`):**
  - Default theme is Dark Mode with user toggle support for Light Mode via `next-themes` (`ThemeProvider`).
  - Dark Mode CSS Variables: background `#06070a`, surface `#0d1117`, surface-light `#151b23`, card `#11161d`, card-hover `#161d26`, primary text `#ffffff`, secondary text `#a1a1aa`, muted text `#626872`.
  - Accent Colors: `--color-primary: #00b3bf`, `--color-primary-light: #00d4e0`, `--color-primary-dark: #008a94`.
  - Typography: **Inter** (`--font-inter`, display and headings `h1`–`h6`) and **Lora** (`--font-lora`, serif body and editorial copy).
  - UI Patterns: `.glass-card` backdrop blur containers, subtle dark-mode grain overlay (`body::after` at `z-index: 9998`), high-contrast white/dark primary buttons (`.button-primary`), Gradient-first framing.
  - Web Logos: `/public/images/logo.png` and `/icon.png`. Master logo/banner source files live locally in `D:\BlockFrame\Logo\`.

---

## 3. Website Offer: Services & Marketplace Products

Defined in `src/lib/data.ts` (and optionally overridden/enriched from Notion `NOTION_PRODUCTS_DB_ID` via `GET /api/products`).

### A. Services Catalog (13 services across 4 teams; 6 featured on homepage)
- **Homepage Priority Services** (rendered on `/` and prebuilt at `/services/<id>`):
  1. `ai-systems` — **AI Systems Deployment** *(AI & Automation)*: Support, data pipelines, and working operational systems.
  2. `voice-agent` — **AI Voice Agent Service** *(AI & Automation)*: 24/7 inbound voice/chat qualification and calendar booking.
  3. `web-apps` — **Web & App Engineering** *(Engineering)*: Full-stack web platforms and mobile applications.
  4. `managed-agent-services` — **Managed AI Services** *(AI & Automation)*: Done-for-you operation, maintenance, and reliability.
  5. `social-media` — **Social Media Systems** *(Growth & Marketing)*: Automated content systems and multi-platform posting infrastructure.
  6. `ugc-video-production` — **UGC & Explainer Videos** *(Content & Creative)*: Scripted demos, UGC-style explainers, and video ads.
- **Additional Catalog Services in `src/lib/data.ts`:**
  - *AI & Automation:* `ai-agents-local` (Local AI Systems), `ai-agents-cloud` (Cloud-Based AI Systems), `autonomous-systems` (Automation Systems), `specialized-agent-dev` (Custom AI Development).
  - *Content & Creative:* `motion-graphics` (Motion Graphics & VFX), `ads-video` (Video Ad Production).
  - *Growth & Marketing:* `social-ads-campaigns` (Paid Ad Campaigns).

### B. Productized Marketplace Systems (`/marketplace/products`)
Four flagship systems, each with a dedicated detail page under `/marketplace/products/<slug>`:
1. **`voice-agent-24-7`** — *Voice Agent: 24/7 AI Phone Assistant, Call Handler & Meeting Booker* (`AI Systems`, Tiers: Starter, Growth, Pro).
2. **`proposal-led-agentic-outreach`** — *Proposal Led Agentic Outreach System* (`Growth Automation`, Tiers: 1 Month Free Trial, Workflow Blueprint, Build Sprint, Managed System).
3. **`blog-os-automated-notion-cms`** — *Blog OS Automated Notion CMS Blog Publishing System* (`Content Systems`, Tiers: 1 Month Free Trial, One-Time Setup, Monthly Care, DIY Blueprint).
4. **`social-agent-multi-platform`** — *Social Agent: AI Multi-Platform Posting, Engagement & Lead Qualification* (`Growth Systems`, 15 platforms, Tiers: DIY Blueprint, Build Sprint, Managed System).

---

## 4. Portfolio & Founder Credentials (`/portfolio`)

The `/portfolio` route showcases **Sergeo Ndonwi** (`src/app/portfolio/page.tsx`, `PortfolioClient.tsx`, `TailoredResumeModal.tsx`, `ToolLogo.tsx`):
- Interactive discipline jump navigation across video editing & motion graphics, Web3 community operations, custom Discord bots (**Ignition** verified bot: `top.gg/bot/1388870348841287690`), AI systems (**Groply** autonomous commerce engine), team testimonials (Avocado DAO COO recommendation), client FAQ, and role-tailored resume modal.
- Structured Schema.org `Person` and `ProfilePage` JSON-LD for search/AI discovery.
- **Latest Verified Credentials:**
  - **EF SET English Certificate:** **92/100 · CEFR C2 Proficient** (Listening `100/100`, Reading `84/100`), issued Nov 19, 2026. Verification: `https://cert.efset.org/en/MsxK2B`. PDF: `/public/documents/ef-set-certificate-sergeo-ndonwi.pdf`, preview: `/public/images/cert-efset-c2.webp`.
  - **Additional Certifications:** Anthropic Claude Academy (AI Fluency, Human-Agent Teams), Profunda Academy (Media Production, Community Management), EC-Council (`CSCU`, `EHE`, `NDE`).

---

## 5. Website Technical Stack & Route Map

### Stack (`package.json`)
- **Framework:** Next.js `16.2.1` (App Router + Turbopack)
- **Runtime:** React `19.2.4`, TypeScript `5`
- **Styling:** Tailwind CSS `4` (`@tailwindcss/postcss`)
- **UI & Motion:** Framer Motion `12.38.0`, `react-icons`, `react-tsparticles` / `tsparticles-slim`, `next-themes`
- **Content & CMS:** `@notionhq/client`, `react-markdown`, `remark-gfm`, `dotenv`

### Public Pages (`src/app/`)
| Route | Purpose | Notes |
|---|---|---|
| `/` | Homepage (`page.tsx`) | Hero + Blog OS terminal demo, Proof case studies, Priority Services, 4-step Process, Lead capture form |
| `/portfolio` | Sergeo Portfolio | Interactive portfolio, interactive security checklist, lightbox viewer, Tailored Resume modal |
| `/blogs` | Intelligence Hub | Editorial cover, featured post, trending grid, client search/filter (`BlogExplorer`), sticky sidebar (`BlogSidebar`) |
| `/blog/[slug]` | Article Detail | Canonical slug URL, child-block rendering, reading progress, TOC, JSON-LD `BlogPosting` & `FAQPage` |
| `/blogs/category/[slug]` | Category Feed | Dynamic category views (`ai-news`, `guides`, `educational`, `tech`, etc.) |
| `/post/[id]` | Legacy Post Route | Resolves legacy UUID links to canonical `/blog/[slug]` |
| `/ai-news`, `/guides` | Redirects | Redirect cleanly to `/blogs/category/ai-news` and `/blogs/category/guides` |
| `/videos` | Video Showcase | Pulls Notion posts with `category=videos` & YouTube/TikTok/Instagram embeds |
| `/marketplace/products` | Product Catalog | Lists the 4 flagship systems (Notion-overridable via `/api/products`) |
| `/marketplace/products/[slug]` | Product Pages | Individual product landing pages (`voice-agent-24-7`, etc.) |
| `/services/[serviceId]` | Service Pages | Detail pages for services |

### Machine-Readable Discovery & Syndication
- `/sitemap.xml` (`src/app/sitemap.ts` — `force-dynamic`, includes static routes, services, products, and live Notion posts/categories)
- `/robots.txt` (`src/app/robots.ts` — allows `/`, disallows `/api/`)
- `/llms.txt` (`src/app/llms.txt/route.ts` — full markdown bodies of all approved blog posts for AI agents)
- `/agents.txt` & `/ai.txt` — Structured agent manifests pointing to canonical URLs and per-post markdown (`/api/posts/<slug>/markdown`)
- `/rss.xml`, `/feed.xml`, `/feed.json` — Dynamic RSS and JSON feeds
- `/indexnow-key.txt` — IndexNow verification endpoint

### Backend API Endpoints (`src/app/api/`)
- `POST /api/leads` — Contact form ingestion into Notion Leads DB (`NOTION_LEADS_DB_ID`), honeypot `_hp` spam guard, sets `Source = "Website"`, `Status = "New"`.
- `POST /api/newsletter` — Blog newsletter signup into Notion Newsletter Subscribers DB (`NOTION_NEWSLETTER_DB_ID`, fallback to Leads DB with `Source = "Blog"`), 60s per-IP throttle + honeypot `_hp`. *Note: Stores subscribers in Notion; automated email dispatch (e.g. Resend) is not yet wired up.*
- `GET / POST /api/posts`, `GET /api/posts/[id]`, `GET /api/posts/[id]/markdown`, `GET /api/debug-posts` — Notion blog querying, post creation + IndexNow ping, and plain-markdown post mirror.
- `GET / POST /api/products` — Marketplace product sync with `NOTION_PRODUCTS_DB_ID`.
- `GET / POST /api/revalidate` — On-demand Next.js ISR cache invalidation (`?secret=...&path=/blogs`).
- `GET /api/image-proxy` — Edge runtime caching proxy for expiring Notion S3 image URLs (`ALLOWED_HOSTS` enforced).
- `GET /api/youtube-title` — YouTube title lookup via `YOUTUBE_API_KEY`.
- `GET /api/groply/widget-config/[tenantId]` & `POST /api/groply/widget-chat` — Reverse proxy to `https://groply.blockframe.cloud` for the site's embedded chat widget (`/public/widget.js`, loaded in `src/app/layout.tsx` with `data-tenant-id="ece0006a-670e-4888-b8ea-f1a95013a03c"`).

### Redirects (`next.config.ts`)
Maps broken legacy paths (`/blog/null`, `/marketplace/null`, `/marketplace/products/null`) and retitled slugs (e.g., old genome post URL) with permanent `308`/`301` redirects.

---

## 6. Blog OS, Caching & Analytics Architecture

### Notion CMS Pipeline (`src/lib/blogData.ts` & `src/lib/notionClient.ts`)
- **Live Source of Truth:** Approved Notion posts (`Status = "approved"`) drive `/blogs`, `/blog/[slug]`, `/videos`, `/sitemap.xml`, `/llms.txt`, and RSS/JSON feeds. `samplePosts` in `src/lib/data.ts` serves only as static fallback.
- **Caching:** 5-minute (`TTL_MS = 5 * 60 * 1000`) in-process cache (`globalThis.__bflBlogCache`) plus Next.js ISR (`revalidate = 300`).
- **Sorting:** Primary by `Date` (descending), tie-breaker by Notion `created_time` (descending), then `updatedAt`.
- **Content Format Rule:** Store article content in **Notion child blocks** (paragraphs, headings, lists, images, videos, code, bookmarks) rather than dumping plain text into the `Content` property, so rich blocks and media render cleanly. Expiring Notion-hosted media URLs automatically route through `/api/image-proxy`.
- **Default Cover Image:** `/images/ai-news-cover.jpg`.

### Analytics (`src/app/layout.tsx` & `src/lib/analytics.ts`)
- Dual tracking via `trackEvent(eventName, params)`:
  1. **Google Analytics 4:** `G-26F8JQCTL7`
  2. **Self-Hosted Umami:** `https://analytics.blockframe.cloud/script.js` (`data-website-id="50e20ba0-977a-49f9-bb0e-bacd3c81122a"`)

---

## 7. Laptop Workspace Map & Connected Systems

When working on Sergeo's Windows laptop, key files live in these locations:
- **Website Repository (Primary Codebase):** `D:\BlockFrame\website`
- **Brand Assets & Company Root:** `D:\BlockFrame` (`Logo/`, `BlockFrame Labs Brandbook.pdf`, `AGENTS.md`, `CLAUDE.md`)
- **Video Production Pipeline & Assets:** `D:\Codex\Blockframe-Labs-Production` (start with `README_START_HERE.md` — contains HyperFrames projects, SFX library, voiceover refs, long-form workflow)
- **Cloud Shared Knowledge (Google Drive):** Folder `BlockFrame Labs Knowledge` (contains Google Doc + Markdown copy of this file for cloud agents like Muse and Clawdbot)

---

## 8. Infrastructure, Deployment & Agent Boundaries

### Hosting & Deploy Flow
- **Live Production (`www.blockframe.cloud`):** Routed through **Cloudflare** to **Vercel**, which **auto-deploys automatically** whenever changes are pushed to GitHub `origin main` (`https://github.com/mybotts/Block-Frame-Website-.git`).
- **Secondary VPS (`76.13.255.164`):** Hosts Umami analytics (`analytics.blockframe.cloud`), Groply widget backend (`groply.blockframe.cloud`), Hermes background agents (`/data/workspace/hermes-agents/`), and a secondary/preview `blockframe-cloud` systemd service on port `3101`.
- **Windows Git Note:** Local `.git/config` inside `D:\BlockFrame\website` configures `http.sslbackend = openssl` so Git operations do not stall on Windows Schannel certificate revocation checks.

### Required Environment Variables (Names Only)
`NOTION_TOKEN`, `NOTION_POSTS_DB_ID`, `NOTION_PRODUCTS_DB_ID`, `NOTION_LEADS_DB_ID`, `NOTION_NEWSLETTER_DB_ID`, `YOUTUBE_API_KEY`, `INDEXNOW_KEY`, `INDEXNOW_HOST`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_SITE_URL`

### Coding Agent Workflow & Guardrails
1. **Local Dev & Verification:** Always run `npm run build` (and `npx eslint <changed-files>`, since repo-wide `npm run lint` currently has pre-existing legacy errors) in `D:\BlockFrame\website` and verify clean build before pushing. Note: `npm run build` passes cleanly even without `.env.local`; create a gitignored `.env.local` only if testing live Notion CMS data locally.
2. **GitHub Auto-Deploy:** Pushing verified changes to `origin main` automatically publishes to production on Vercel.
3. **Approval Required:** Ask Sergeo for explicit permission before:
   - SSHing into or restarting services on the VPS (`76.13.255.164`)
   - Deleting files or Notion records/databases
   - Changing `.env*` secrets or billing/paid API settings
4. **Keep Knowledge Synchronized:** After any major site update (new pages, changed routes, updated services/products, new integrations, updated credentials), update this file (`BLOCKFRAME_LABS_COMPANY_REFERENCE.md`) in the same commit, and ask Sergeo or run the Google Drive sync so cloud agents stay up to date.

---

## 9. Agent Roster & Official Links

### Team Roster (Autonomous / VPS Operations)
- **Sergeo Ndonwi:** Founder & CEO (final approval on deployments, VPS, secrets, strategy)
- **Daniel:** Web Engineer (Next.js website & Notion publishing pipelines)
- **Roy:** Website Content Specialist (Notion articles & content workflow)
- **Hans:** Content Distribution (social scheduling & distribution)
- **Rex:** Executive PA (cross-agent coordination & daily briefs)
- **SEO Consultant:** Technical SEO, Schema.org, AI search optimization
- **Michael:** Video Production

### Verified Social Links
- **X (Twitter):** `https://x.com/blockframelabs`
- **YouTube:** `https://youtube.com/@blockframelabs?si=Z2MnWDopzMohKjXd`
- **TikTok:** `https://www.tiktok.com/@blockframe_labs?_r=1&_t=ZN-96Et1Hif4j8`
- **Instagram:** `https://www.instagram.com/blockframelabs?igsh=MWtwYWQycHR3cXJlYw==`
