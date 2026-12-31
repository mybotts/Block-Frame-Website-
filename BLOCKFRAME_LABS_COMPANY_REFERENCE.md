# BlockFrame Labs — Central Company & Website Reference

**Last Updated:** 2026-12-21
**Audience:** All BlockFrame Labs cloud agents (e.g., Muse, Clawdbot), local coding agents (Claude Code, Codex, Cursor, Windsurf, OpenCode, Antigravity), and server/team agents (Daniel, Roy, Hans, Rex, SEO Consultant, Michael).  
**Purpose:** Single authoritative source of truth for what BlockFrame Labs is, how the website works, brand voice and design rules, local folder paths, and safe workflow guidelines.

> **Security Rule:** Never store API tokens, passwords, private keys, or `.env` values in this document or in Google Drive. Only secret variable *names* are documented here.

---

## 0. Studio website and refresh (21 Dec 2026)

The December 20 website upgrades are in main at 4fdc316. The follow-up changes below are staged for review on codex/studio-refresh. Check deployment before describing the refreshed reel as live.

- **Navigation and layout.** Home, Products & skills and Blogs remain the primary discovery links. Brief builder follows them in the header and is also linked from Contact. On phones the menu opens with the same four shortcuts. Work, Motion design, case studies, guides and videos remain available in the menu. The homepage pairs the headline and clickable reel at 960px and above. The 3D gallery loads near the viewport.
- **Brief edits.** Visitors can request delivery in 3 days or less. Confirm rush availability with the quote. Changing choices updates untouched lines in the generated summary and preserves custom wording. Reset asks for confirmation. Check any edited fields before submitting.
- **Film to enquiry (every player):** `WorkLightbox` now carries "Get a quote for a similar project" in the header during playback and in an end card when a film finishes. It follows the selected film through Previous and Next, opens `QuoteDialog` with the Lane pre-set and an editable Reference title/link (plus a Clear reference action) built from a validated work item id (`src/lib/quote.ts`, `QuoteDialog.tsx`, `QuoteForm.tsx`). The lead message now carries `Lane:`, `Reference:`, `Reference ID:` lines.
- **Showreel.** A 32-second cut of the four published motion films with an original instrumental score and studio end mark. The offline master stays outside the website. Rebuild with scripts/studio_reel.py, an Inter Bold font file and an external output path. The player requests a fast-start MP4 only on click. It chooses 480p, 720p or 1080p using viewport and connection hints and falls back to 480p on a long wait or media error. Visitors can select a quality manually. The older preview is retained but unlinked.
- **/motion-design:** new page with four categories that have real samples (product launches, brand films, kinetic type and logo animation, 3D and product renders). SaaS demos are handled as a private request in the copy, not an empty category. Service, BreadcrumbList and ItemList schema.
- **/brief:** brief builder on fixed local rules (no AI calls, no prices). Type, length, deliverables, complexity, voiceover, deadline and footage produce an editable scope summary plus a direction and up to two real examples; the summary opens the quote form pre-filled with the lane and message.
- **Video service pages:** `/services/saas-launch-videos`, `/services/commercial-editing`, `/services/youtube-editing`, `/services/ai-assisted-video` (unique copy, FAQs, examples, schema, sitemap). `/services/motion-graphics` and `/services/3d-animation` redirect to `/motion-design` (the second to `#3d`).
- **Case briefs (milestone 7):** `/work/case-studies` holds concise briefs for the four motion films (Kiln, Loonen, Token Pocket, tock logo animation): the challenge, the decisions, how the cut unfolds, and what was delivered. Each brief plays its film in full and carries the quote action. Every line describes what is on screen; no clients, metrics or prices are claimed (covered by a test). Linked from `/work`, `/motion-design`, the footer and the sitemap.
- **Tests:** `npm test` runs `test:quote` (8), `test:brief` (5) and `test:cases` (3) through `tsc` into `.test-out/` (gitignored). Browser checks used a mocked `/api/leads` fetch; no real enquiries were sent.
- **Still open / intentionally omitted:** Owner review of the new reel and final mix. Before/after comparisons do not apply to the motion films, which were built from scratch, and no cleared before/after pairs exist for other work, so comparison sections are not published. Case briefs carry no metrics because no verified outcomes are on record.

---

## 1. Company Overview

- **Company Name:** BlockFrame Labs
- **Primary Front-Door Positioning:** **Video editing studio** ("Video that does the selling. One offer, four lanes.") — backed by practical AI systems, web engineering, and automated content pipelines (`Also from BlockFrame Labs`).
- **Secondary Pillars:** Productized AI systems and services (Voice Agent, Blog OS, Proposal-Led Outreach, Social Agent) and full-stack web/app engineering.
- **Founder / CEO:** Sergeo Ndonwi
- **Primary Website:** `https://www.blockframe.cloud` (canonical host `www.blockframe.cloud`)
- **Contact Email:** `contact@blockframe.cloud` (Personal portfolio inquiries: `contactsergeo@gmail.com`)
- **Booking Link:** `https://calendly.com/blockframemedia/30min`
- **GitHub Repository:** `https://github.com/mybotts/Block-Frame-Website-`
- **Studio Production Workflow ("Brief, cut, notes, delivery."):**
  1. **Brief** — Client sends footage, goal, and reference; we confirm scope, project price, and turnaround before starting.
  2. **First cut** — Cut built around the hook and payoff, delivered via review link.
  3. **Notes** — Timestamped client notes applied until the cut is right.
  4. **Delivery** — Masters sized for each platform, plus project files when needed.
- **Systems Delivery Methodology ("Audit. Productize. Deploy."):** Audit workflow -> Productize solution -> Deploy & validate -> Operate or hand off.

---

## 2. Brand Voice & Visual Identity

### Voice & Copywriting Rules
- **Core values:** Practicality, Reliability, Transparency, Efficiency.
- **Tone:** Direct, pragmatic, confident, upright prose — crisp statements with zero hype fluff or vague filler. The site stays neutral on client status: no sample or client labels anywhere (Sergeo's rule, applied 19 Dec 2026). Still note *"AI-generated visuals"* where used. Keep long-form confidentiality clear (*"Long-form samples stay private. We share private links on request."*).
- **Terminology for systems:** Say **"AI systems and services"** in general agency copy rather than "AI agents" (unless naming a product like *Voice Agent* or *Social Agent*).
- **Formatting rule:** **No em dashes** (`—`) in public marketing/editorial prose copy; use commas or rephrase cleanly.

### Visual Identity & Design Tokens (`src/app/globals.css`)
- **Live Theme System:** Warm amber studio accent over crisp dark/light neutrals via `next-themes` (`ThemeProvider`).
  - **Dark Mode (Default):** Background `#06070a`, surface `#0d1117`, surface-light `#151b23`, card `#11161d`, card-hover `#161d26`, primary text `#ffffff`, secondary text `#a1a1aa`, muted text `#7c828c`.
  - **Dark Accent:** `--color-primary: #f0a44a`, `--color-primary-light: #f7bd6e`, `--color-primary-dark: #c98230`.
  - **Light Mode:** Background `#f5f6f8`, surface `#ffffff`, surface-light `#ebedf0`, primary text `#0f1318`, secondary text `#4b5563`, muted text `#5f6672`.
  - **Light Accent:** `--color-primary: #9a5a08`, `--color-primary-light: #7e4805`, `--color-primary-dark: #613603` (`.light .vf-btn` uses `#ffffff` text for WCAG AA contrast).
- **Typography:** **Inter** (`--font-inter`, primary UI & headings `h1`–`h6`) and **Lora** (`--font-lora`, serif accent/editorial copy).
- **Logo & Assets:** Web logo `/public/images/logo.png` (`min clear space 50px`, `min width 128px`). Social card `/public/images/og-preview.png` (`1200x630`). Master source logo/banners live in `D:\BlockFrame\Logo\`. *(Note: the legacy PDF Brandbook in `D:\BlockFrame\BlockFrame Labs Brandbook.pdf` references the earlier `#00F0FF` cyan palette; the live website uses the warm amber studio theme above.)*

---

## 3. Core Offer: Video Lanes, Work & Products

### A. Four Video Editing Lanes (`src/lib/work.ts`)

The homepage and /work lead with Tally, Ostium and RIFT, followed by Agentbus, Vela and Plink. All six also appear on /motion-design. The full archive remains available.

1. **Long-form (`long-form`):** YouTube episodes, podcasts, webinars, walkthroughs -> chaptered cut with b-roll, graphics, captions, and clean master. *(Public samples stay private; private links shared on request.)*
2. **Short-form (`short-form`):** Shorts, Reels, TikTok -> hook in first second, mute-readable captions, retention pacing. Public client cuts under `public/work/clips/`: *"Am I a Narcissist?"* (`0:28`), *"Organizing Is Not Decluttering"* (`0:45`).
3. **Ads (`ads`):** DTC ads and product launch films built for testing -> one idea per cut with hook & length variations. Labelled spec cuts under `public/work/ads/` (*"AI-generated visuals"*): *"Skincare ad, hook A: Mirror"* (`0:28`), *"Skincare ad, hook C: Bottle sunbeam"* (`0:28`).
4. **Motion graphics (`motion-graphics`):** Logo animation, title sequences, brand motion design. Public client cut under `public/work/motion/`: *"Logo animation"* (`16:9`, `0:15`).

### B. Productized Systems & Skills (`/marketplace/products`)
Served dynamically via `GET /api/products` (overlays live Notion `NOTION_PRODUCTS_DB_ID` rows on top of `src/lib/data.ts`), rendered in `src/components/Catalog.tsx` as single-line expandable accordion rows with filter pills (`All`, `Free`, `Free trial`, `New`, `Paid`), plus a dedicated **Skills** section (`src/lib/catalog.ts`):
1. **`voice-agent-24-7`** — *Voice Agent: 24/7 AI Phone Assistant, Call Handler & Meeting Booker* (`AI Systems`, Tiers: Starter, Growth, Pro).
2. **`proposal-led-agentic-outreach`** — *Proposal Led Agentic Outreach System* (`Growth Automation`, Tiers: 1 Month Free Trial, Workflow Blueprint, Build Sprint, Managed System).
3. **`blog-os-automated-notion-cms`** — *Blog OS Automated Notion CMS Blog Publishing System* (`Content Systems`, Tiers: 1 Month Free Trial, One-Time Setup, Monthly Care, DIY Blueprint).
4. **`social-agent-multi-platform`** — *Social Agent: AI Multi-Platform Posting, Engagement & Lead Qualification* (`Growth Systems`, 15 platforms, Tiers: DIY Blueprint, Build Sprint, Managed System).

### C. Additional Agency Services (`src/lib/data.ts`)
13 services across 4 teams in `data.ts` (including `/services/ai-systems`, `/services/voice-agent`, `/services/web-apps`, `/services/managed-agent-services`, `/services/ugc-video-production`, `/services/social-media`).

---

## 4. Portfolio & Founder Credentials (`/portfolio`)

Interactive multi-disciplinary portfolio for **Sergeo Ndonwi** (`src/app/portfolio/page.tsx`, `PortfolioClient.tsx`, `TailoredResumeModal.tsx`, `ToolLogo.tsx`):
- Features video editing & motion reels, Web3 community ops, custom Discord bots (**Ignition** verified bot: `top.gg/bot/1388870348841287690`), AI systems (**Groply** autonomous commerce engine), team testimonials, interactive reliability checklist, and role-tailored resume modal.
- **Verified EF SET Credential:** **92/100 · CEFR C2 Proficient** (Listening `100/100`, Reading `84/100`), issued Nov 19, 2026 (`https://cert.efset.org/en/MsxK2B`, PDF at `/public/documents/ef-set-certificate-sergeo-ndonwi.pdf`, image `/public/images/cert-efset-c2.webp`).
- Additional credentials: Anthropic Claude Academy, Profunda Academy, EC-Council (`CSCU`, `EHE`, `NDE`), Avocado DAO COO recommendation.

---

## 5. Website Technical Stack & Route Map

### Stack (`package.json`)
- **Framework:** Next.js `16.2.1` (App Router + Turbopack)
- **Runtime:** React `19.2.4`, TypeScript `5`
- **Styling:** Tailwind CSS `4` (`@tailwindcss/postcss`)
- **3D, UI & Motion:** `three` (`^0.187.0`), Framer Motion `12.38.0`, `react-icons`, `react-tsparticles`, `next-themes`
- **Content & CMS:** `@notionhq/client`, `react-markdown`, `remark-gfm`, `dotenv`

### Public Pages (`src/app/`)
| Route | Purpose | Notes |
|---|---|---|
| `/` | Studio Home (`page.tsx`) | `Stage3D` Three.js arc hero, ticker, Four Lanes, 5-tile Selected Work (`WorkCard` + `WorkLightbox`), Process, FAQ (`src/lib/faq.ts`), `QuoteForm` / `QuoteModal`, compact link bar (`Also from BlockFrame Labs`) |
| `/work` | Video Work Showcase | Filtered by 4 lanes (`#long-form`, `#short-form`, `#ads`, `#motion-graphics`), `VideoObject` list schema |
| `/motion-design` | Motion design | Four categories with real samples, quote actions, Service + ItemList schema |
| `/brief` | Brief builder | Local-rules scope summary, direction and examples; opens the quote form pre-filled |
| `/work/case-studies` | Case briefs | Challenge, decisions, how it unfolds and delivered, for the four motion films |
| `/contact` | Contact & FAQ | Direct email/Calendly, `QuoteForm`, `Faq` list, `FAQPage` JSON-LD |
| `/marketplace/products` | Products & Skills | Expandable `Catalog.tsx` rows + filter chips (`marketplaceSkills` in `src/lib/catalog.ts`: Iris links to `/iris`, Limelight links to its Kit form `https://blockframe-labs.kit.com/e2b2ee0ad9/`) |
| `/marketplace/products/[slug]` | Product Detail Pages | Individual landing pages for the 4 flagship systems |
| `/portfolio` | Sergeo Portfolio | Interactive discipline showcase, credentials, tailored resume modal |
| `/blogs` | Intelligence Hub | Lead dispatch, trending briefings, `BlogExplorer`, sticky `BlogSidebar` newsletter signup |
| `/blog/[slug]` | Article Detail | Canonical slug URL, child-block rendering, reading progress, TOC, JSON-LD `BlogPosting` + studio `Footer` |
| `/blogs/category/[slug]` | Category Feed | Dynamic category views (`ai-news`, `guides`, `educational`, `tech`) |
| `/post/[id]` | Legacy Post Route | Redirects legacy Notion UUIDs to `/blog/[slug]` |
| `/ai-news`, `/guides` | Redirects | Redirect cleanly to `/blogs/category/ai-news` and `/blogs/category/guides` |
| `/videos` | Video Showcase Feed | Embeds Notion `category=videos` entries (YouTube/TikTok/Instagram) |
| `/services/[serviceId]` | Service Pages | Detail pages for agency services |

### SEO, Discovery & Feeds
- `/sitemap.xml` (`force-dynamic` — static routes including `/work` & `/contact`, services, products, live Notion posts & categories)
- `/robots.txt` (allows `/`, disallows `/api/`, canonical host `www.blockframe.cloud`)
- `/llms.txt`, `/agents.txt`, `/ai.txt` (agent discovery manifests updated for Video Editing Studio + Products + Blog posts)
- `/rss.xml`, `/feed.xml`, `/feed.json`, `/indexnow-key.txt`
- Root JSON-LD in `layout.tsx` emits one unified `@id: "https://www.blockframe.cloud/#organization"` + `WebSite` schema (no conflicting duplicates on `/`); `/` adds `Service` + `FAQPage`; `/work` adds `ItemList`/`VideoObject`; `/contact` adds `FAQPage`.

### API Endpoints (`src/app/api/`)
- `POST /api/leads` — Quote & contact form ingestion into Notion Leads DB (`NOTION_LEADS_DB_ID`), `_hp` honeypot, sets `Source = "Website"`, `Status = "New"`.
- `POST /api/newsletter` — Saves subscriber into Notion (`NOTION_NEWSLETTER_DB_ID` or fallback Leads DB `Source = "Blog"`) **AND syncs subscriber to Kit** (`https://api.kit.com/v4/subscribers` + optional form `KIT_FORM_ID` via `KIT_API_KEY`) so broadcasts reach subscribers. Kit failure is logged without failing the visitor signup; enforces 60s/IP throttle + `_hp` honeypot.
- `GET / POST /api/posts`, `GET /api/posts/[id]`, `GET /api/posts/[id]/markdown`, `GET /api/debug-posts` — Notion blog posts CRUD, IndexNow ping, and plain-markdown mirror.
- `GET / POST /api/products` — Marketplace product sync with `NOTION_PRODUCTS_DB_ID`.
- `GET / POST /api/revalidate` — On-demand Next.js ISR cache invalidation (`?secret=...&path=/blogs`).
- `GET /api/image-proxy` — Edge runtime caching proxy for expiring Notion S3 images.
- `GET /api/youtube-title` — YouTube title resolver via `YOUTUBE_API_KEY`.
- `GET /api/groply/widget-config/[tenantId]` & `POST /api/groply/widget-chat` — Reverse proxy routes for Groply widget backend (`layout.tsx` does not mount `/widget.js` while tenant `ece0006a-670e-4888-b8ea-f1a95013a03c` is inactive/404).

---

## 6. Blog OS, Notion Media & Analytics

- **Notion CMS (`src/lib/blogData.ts` & `src/lib/notionClient.ts`):** Approved Notion posts (`Status = "approved"`) drive `/blogs`, `/blog/[slug]`, `/videos`, `/sitemap.xml`, `/llms.txt`, and RSS/JSON feeds (`TTL_MS = 5 min`, `revalidate = 300`).
- **Image Rewrite (`rewriteImageUrl` in `notionClient.ts`):** Expiring Notion S3 URLs route through `/api/image-proxy` **and** legacy raw GitHub links (`raw.githubusercontent.com/mybotts/Block-Frame-Website-/.../public/...`) rewrite cleanly to local `/...` paths across both child blocks and JSON `Content` property blocks. Default fallback cover: `/images/ai-news-cover.jpg`.
- **Analytics (`src/app/layout.tsx` & `src/lib/analytics.ts`):** GA4 (`G-26F8JQCTL7`) + self-hosted Umami (`https://analytics.blockframe.cloud/script.js`, `data-website-id="50e20ba0-977a-49f9-bb0e-bacd3c81122a"`).

---

## 7. Laptop Workspace Map & Connected Systems

- **Website Git Repository (Main Codebase):** `D:\BlockFrame\website` (`https://github.com/mybotts/Block-Frame-Website-.git`)
- **Brand Assets & Company Root:** `D:\BlockFrame` (`Logo/`, `BlockFrame Labs Brandbook.pdf`, `AGENTS.md`, `CLAUDE.md`)
- **Video Production Pipeline & Assets:** `D:\Codex\Blockframe-Labs-Production` (start with `README_START_HERE.md`)
- **Cloud Shared Knowledge (Google Drive):** Folder `BlockFrame Labs Knowledge` (contains synchronized Google Doc + Markdown copy of this file for cloud agents like Muse and Clawdbot)

---

## 8. Hosting, Env Names & Coding Agent Guardrails

- **Production Deployment:** Cloudflare (`www.blockframe.cloud`) -> Vercel (auto-deploys automatically on every push to GitHub `origin main`). Secondary VPS (`76.13.255.164`) runs Umami (`analytics.blockframe.cloud`), Groply backend (`groply.blockframe.cloud`), Hermes agents, and secondary `blockframe-cloud` service on port `3101`.
- **Windows Git Config:** Local `.git/config` in `D:\BlockFrame\website` uses `http.sslbackend = openssl` to avoid Windows Schannel stalls.
- **Required Environment Variable Names (No Secret Values Stored):**
  `NOTION_TOKEN`, `NOTION_POSTS_DB_ID`, `NOTION_PRODUCTS_DB_ID`, `NOTION_LEADS_DB_ID`, `NOTION_NEWSLETTER_DB_ID`, `KIT_API_KEY`, `KIT_FORM_ID`, `YOUTUBE_API_KEY`, `INDEXNOW_KEY`, `INDEXNOW_HOST`, `REVALIDATE_SECRET`, `NEXT_PUBLIC_SITE_URL`
- **Standard Workflow Rules:**
  1. Run `npm run build` (and `npx eslint <changed-files>`) inside `D:\BlockFrame\website` before committing/pushing `origin main`. *(Repo-wide `npm run lint` has pre-existing legacy errors; `npm run build` compiles cleanly even without local `.env.local`.)*
  2. Always ask Sergeo before accessing or restarting the VPS (`76.13.255.164`), modifying `.env*` secrets, deleting files/databases, or incurring paid generation costs.
  3. Update this document (`BLOCKFRAME_LABS_COMPANY_REFERENCE.md`) in the same commit after major site changes, and keep Google Drive `BlockFrame Labs Knowledge` synced.

---

## 9. Team Roster & Social Links

- **Founder & CEO:** Sergeo Ndonwi
- **Operations / Agent Roster:** Daniel (Web Engineer), Roy (Content Specialist), Hans (Distribution), Rex (PA), SEO Consultant, Michael (Video Production)
- **X:** `https://x.com/blockframelabs`
- **YouTube:** `https://youtube.com/@blockframelabs?si=Z2MnWDopzMohKjXd`
- **TikTok:** `https://www.tiktok.com/@blockframe_labs?_r=1&_t=ZN-96Et1Hif4j8`
- **Instagram:** `https://www.instagram.com/blockframe_labs?igsh=MWtwYWQycHR3cXJlYw==`
