# Blueprint_Old — Original State & Historical Blueprint

> **IMMUTABLE BASELINE RECORD — DO NOT OVERWRITE**
>
> This document captures the exact pre-transformation baseline of the **QuickTools Vault (`QT-v2` / `micro-tools`)** workspace as it existed on **2026-12-13** at Git commit `9ff314a`. It serves as the permanent historical reference and institutional memory prior to any major redesign, restructuring, or rebuild. All future changes must be documented in [`Blueprint_Current.md`](./Blueprint_Current.md) and [`Visual_Blueprint.md`](./Visual_Blueprint.md) — never by silently editing or overwriting this baseline.

---

## 1. Baseline Metadata & Provenance

| Attribute | Value |
| :--- | :--- |
| **Workspace Name** | `micro-tools` (Product Name: **QuickTools Vault `QT-v2`**) |
| **Package Version** | `0.1.0` (`private: true`) |
| **Baseline Snapshot Date** | `2026-12-13` |
| **Git HEAD Commit** | `9ff314a` (`2026-12-10 21:58:10 +0530`) |
| **Working Tree State** | Clean (`git status --short` returned zero modified/untracked files) |
| **Primary Stack** | Next.js `16.4.6` (App Router, Turbopack), React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.5` |
| **Catalog Size** | `100` verified client-side tools across `6` categories |
| **Automated Audit Verdict** | `PASS` (`security/zero-egress-report.json`, generated `2026-12-10T16:18:02.683Z`: 101 routes audited, 0 external requests, 0 missing CSP headers, 0 page errors) |
| **Production SBOM** | `73` components (`security/sbom.cyclonedx.json`, CycloneDX format, permissive licenses) |

### Pre-Baseline Git Evolution
1. **`1550249` (2026-10-18)** — Initial commit from Create Next App (`app/` directory scaffold, Tailwind/PostCSS, TypeScript, ESLint, `AGENTS.md`).
2. **`d6e8fc0` (2026-11-23)** — Migrated to `src/app/` and launched the 100 client-side micro-tools platform across 9 engine modules and `src/config/tools.ts`.
3. **`79a2471` (2026-12-03)** — Added PWA offline support (`public/sw.js`, `manifest.ts`, icons), `AgenticChat.tsx`, `CommandPalette.tsx`, Magic Paste auto-router, `#qt=` URL state sharing, Offline QR modal, Canvas PNG Share Cards, local KPI telemetry, `SocialShareBar.tsx`, `ToolComments.tsx`, and `config/scale-gates.json`.
4. **`9ff314a` (2026-12-10)** — **QT-v2 Deployment-Ready Hardening Release**:
   - Introduced Next.js 16 `src/proxy.ts` enforcing per-request cryptographic CSP nonces (`connect-src 'self' blob: data:`).
   - Upgraded `pdfjs-dist` to `6.5.438` with locally synced worker (`scripts/sync-pdfjs-worker.mjs`) and `isEvalSupported: false`.
   - Added Acrobat-compatible ISO 32000-2 AES-256 PDF encryption/decryption (`@pdfsmaller/pdf-encrypt` / `@pdfsmaller/pdf-decrypt`) alongside `.qtvault` AES-256-GCM.
   - Restricted Speech-to-Text and Text-to-Speech to local/on-device OS engines only.
   - Removed consumer social embeds (`SocialShareBar.tsx`) and Giscus comments (`ToolComments.tsx`) to enforce zero-egress route isolation.
   - Added legal/compliance pages (`/privacy`, `/terms`, `/licenses`), `Footer.tsx`, CycloneDX SBOM generation (`scripts/generate-sbom.mjs`), and Playwright HAR zero-egress audit (`tests/zero-egress.spec.ts`).
   - Retired the 100,000-page programmatic SEO plan in favor of a capped 100–300 tool compliance catalog.

---

## 2. Original Purpose, Vision, Objectives & Scope

### Purpose & Vision
QuickTools Vault (`QT-v2`) was built as a **browser-enforced, zero-external-egress document and data utility suite** delivering 100 client-side micro-tools in a single dark-slate web application. Its target audience is compliance-bound teams (legal, accounting, HR, healthcare administration, and security-conscious developers) prohibited from uploading sensitive files to cloud SaaS utilities.

### Core Objectives
1. **Strict Zero-External-Egress Execution:** All file, text, image, PDF, crypto, and financial processing runs 100% locally in the browser, enforced at the HTTP header level via CSP (`connect-src 'self' blob: data:`) and verified via automated Playwright HAR captures.
2. **Offline / Airplane-Mode Resilience:** Installable PWA with Service Worker runtime caching (`public/sw.js`) so visited tools and local vendor workers operate with Wi-Fi disabled.
3. **Instant Discovery & Zero-Friction Workflow:** Find and launch any of the 100 tools in milliseconds via `Ctrl+K` Command Palette, local Workflow Finder (`AgenticChat.tsx`), Magic Paste / Drag-and-Drop auto-routing, and pinned/recent shortcuts.
4. **Zero-Server Collaboration:** Share configured tool workflows via client-only `#qt=` Base64URL URL hashes (auto-excluding passwords and file inputs), offline scannable QR codes, and locally rendered 1200×630 PNG result cards.
5. **Enterprise Procurement Readiness (Turnkey Security Packet):** Provide reproducible compliance artifacts (CycloneDX SBOM, `npm audit` CVE gate, Playwright HAR zero-egress report, and legal/license disclosure pages).

### Scope Boundaries (Baseline)
- **In Scope:** 100 standalone client-side tools across 6 categories, local browser storage (`localStorage`/`sessionStorage`), static/SSR Next.js App Router pages, PWA offline caching, security/scale build gates.
- **Explicitly Out of Scope (at Baseline):** User accounts/authentication, cloud persistence/sync, backend API routes (`src/app/api/` does not exist), server-side file processing, third-party analytics/trackers/CDNs, LLM/AI API calls, and multi-tenant SaaS billing.

---

## 3. Existing Architecture, Structure & Components

### High-Level Architectural Pattern
- **Framework:** Next.js `16.4.6` App Router with Turbopack (`src/app/`), React `19.3.0`, strict TypeScript.
- **Security Perimeter:** `src/proxy.ts` (Next.js 16 proxy convention, replacing legacy `middleware.ts`) intercepts page requests, generates a per-request Base64 UUID nonce (`x-nonce`), and attaches strict CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and `Permissions-Policy`.
- **Rendering Strategy:**
  - `/` (`src/app/page.tsx`): Client component (`'use client'`) rendering hero, Magic Paste auto-router, pinned/recent shelves, category filter tabs, and paginated 24-card grid.
  - `/tools/[slug]` (`src/app/tools/[slug]/page.tsx`): Server component configured with `export const dynamic = 'force-dynamic'` (required to read per-request `x-nonce` via `headers()` for the JSON-LD `<script nonce={nonce}>`), wrapping client components `ToolActionBar`, `ToolWorkspace`, and `ToolKpiBar`.
  - `/privacy`, `/terms`, `/licenses`: Static/server legal & license disclosure routes.
  - Metadata routes: `manifest.ts`, `robots.ts`, `sitemap.ts`.
- **Code-Splitting & Engine Routing:** `ToolWorkspace.tsx` uses `next/dynamic(..., { ssr: false })` to lazy-load **9 monolithic category engine bundles** based on `tool.category` and `tool.id` ranges, plus an empty `CUSTOM_TOOL_LOADERS` registry reserved for future `#101+` standalone tools.

### Workspace Directory & File Inventory

```text
c:\Users\admin\Desktop\micro-tools\
├── config/
│   └── scale-gates.json              # Capped catalog governance thresholds (Gate 1: 250/300, Gate 2: 750/1000)
├── public/
│   ├── sw.js                         # Service Worker (quicktools-vault-offline-v2)
│   ├── icon-192.png, icon-512.png    # Generated PWA icons
│   ├── vendor/pdfjs/pdf.worker.min.mjs # Locally synced pdfjs-dist@6.5.438 worker (~1.27 MB)
│   └── file.svg, globe.svg, next.svg, vercel.svg, window.svg  # Unused Create Next App starter SVGs
├── scripts/
│   ├── check-scale-gates.mjs         # Pre-build tool count gate checker
│   ├── gen-pwa-icons.mjs             # Procedural PWA icon generator
│   ├── generate-sbom.mjs             # CycloneDX SBOM generator (npm sbom --omit dev)
│   └── sync-pdfjs-worker.mjs         # Copies pdf.worker.min.mjs from node_modules to public/vendor/pdfjs/
├── security/
│   ├── sbom.cyclonedx.json           # Committed CycloneDX SBOM (73 prod components, ~83 KB)
│   ├── zero-egress-report.json       # Committed Playwright audit summary (PASS, 101 routes)
│   └── zero-egress-audit.har         # Gitignored local HAR recording (~108.9 MB)
├── src/
│   ├── proxy.ts                      # Next.js 16 security proxy (per-request CSP nonce + security headers)
│   ├── app/
│   │   ├── globals.css               # Tailwind CSS v4 import (24 B)
│   │   ├── layout.tsx                # Root dark-slate shell, global SEO/OG metadata, Footer
│   │   ├── manifest.ts               # Web App Manifest (/manifest.webmanifest)
│   │   ├── page.tsx                  # Home dashboard, Magic Paste router, search, paginated 24-tool grid
│   │   ├── robots.ts                 # Dynamic robots.txt
│   │   ├── sitemap.ts                # Dynamic sitemap.xml (Home + 3 legal pages + 100 tool routes)
│   │   ├── licenses/page.tsx         # Open-source dependency license disclosures
│   │   ├── privacy/page.tsx          # Zero-egress privacy & CSP verification guide
│   │   ├── terms/page.tsx            # Terms of use & financial/crypto disclaimers
│   │   └── tools/[slug]/page.tsx     # Dynamic tool page (SSR + JSON-LD + Workspace + KPI + Related tools)
│   ├── components/
│   │   ├── Navbar.tsx                # Sticky header, Ctrl+K trigger, Workflow Finder trigger, NetworkStatusPill
│   │   ├── Footer.tsx                # Global footer with zero-egress badge & legal links
│   │   ├── CommandPalette.tsx        # Ctrl+K / Cmd+K instant tool search modal (max 12 results)
│   │   ├── AgenticChat.tsx           # Local <5ms fuzzy/synonym "Workflow Finder" drawer (no LLM)
│   │   ├── NetworkStatusPill.tsx     # Online/Airplane-Mode indicator, SW registration, PWA Install button
│   │   ├── ShareButton.tsx           # Clean URL copy / native Web Share API fallback
│   │   └── tools/
│   │       ├── ToolWorkspace.tsx     # Dynamic engine loader, #qt= hash hydrator, usage telemetry capture
│   │       ├── ToolActionBar.tsx     # Pin, Share State (#qt=), QR State, Card PNG, Magic Paste banner
│   │       ├── ToolKpiBar.tsx        # Per-tool local KPI strip (Views, Uses, Clicks, Shares, Pin, Last Active)
│   │       ├── OfflineQrModal.tsx    # Localhost-guarded offline QR code generator (<=1,800 chars)
│   │       ├── ShareCardModal.tsx    # 1200×630 Canvas PNG result card preview & exporter
│   │       └── engines/
│   │           ├── pdfHelpers.ts             # Safe pdfjs-dist loader (isEvalSupported: false), WinAnsi sanitizer, downloads
│   │           ├── ImageMediaToolsA.tsx      # Tools #001–#010 (43.9 KB)
│   │           ├── ImageMediaToolsB.tsx      # Tools #011–#020 (47.8 KB)
│   │           ├── PdfToolsA.tsx             # Tools #021–#028 (46.7 KB)
│   │           ├── PdfToolsB.tsx             # Tools #029–#035 (40.2 KB)
│   │           ├── DevCodeToolsA.tsx         # Tools #036–#048 (41.8 KB)
│   │           ├── DevCodeToolsB.tsx         # Tools #049–#060 (35.3 KB)
│   │           ├── CryptoSecurityTools.tsx   # Tools #061–#070 (51.3 KB)
│   │           ├── FinancialTools.tsx        # Tools #071–#085 (21.1 KB)
│   │           └── TextSeoTools.tsx          # Tools #086–#100 (52.2 KB)
│   ├── config/
│   │   ├── site.ts                   # Base URL resolver (NEXT_PUBLIC_SITE_URL -> VERCEL_* -> localhost:3000)
│   │   └── tools.ts                  # Single-file registry of all 100 MicroTool definitions (22.2 KB)
│   └── lib/
│       ├── shareCard.ts              # DOM scraper + HTML5 Canvas 1200×630 card renderer
│       ├── toolAnalytics.ts          # localStorage KPI store (qt_tool_kpis_v1) + custom event bus
│       ├── toolPreferences.ts        # Favorites, Recents (max 8), Magic Paste detector & sessionStorage handoff
│       └── urlState.ts               # #qt= Base64URL serializer/deserializer (12 KB cap) + React valueTracker sync
├── tests/
│   └── zero-egress.spec.ts           # Playwright HAR audit across `/` and all 100 `/tools/[slug]` routes
├── .env.local                        # Local env file (contains legacy/unused keys — see Section 8)
├── .gitignore                        # Ignores node_modules, .next, .env*, security/*.har, test-results
├── AGENTS.md                         # Auto-generated Next.js 16 agent rules notice
├── eslint.config.mjs                 # ESLint v9 flat config (eslint-config-next)
├── next.config.ts                    # { poweredByHeader: false }
├── package.json                      # Dependencies & lifecycle scripts
├── playwright.config.ts              # Playwright test config (127.0.0.1:3000 production server)
├── postcss.config.mjs                # @tailwindcss/postcss configuration
├── README.md                         # QT-v2 security, stack, catalog, and commercial packaging docs
└── tsconfig.json                     # Strict TypeScript config with @/* -> ./src/* alias
```

---

## 4. Features, Functionality & Workflows

### 4.1 The 100 Client-Side Micro-Tools (6 Categories)

| Category | Tool IDs | Count | Engine File(s) | Core Libraries / APIs |
| :--- | :---: | :---: | :--- | :--- |
| **Image, Media & Graphics** | `#001–#020` | 20 | `ImageMediaToolsA.tsx` (`#1–10`), `ImageMediaToolsB.tsx` (`#11–20`) | HTML5 Canvas, `MediaRecorder`, `FileReader`, `JSZip`, `pdf-lib`, DOM/SVG parser |
| **PDF & Document Processing** | `#021–#035` | 15 | `PdfToolsA.tsx` (`#21–28`), `PdfToolsB.tsx` (`#29–35`), `pdfHelpers.ts` | `pdf-lib`, `pdfjs-dist@6.5.438`, `@pdfsmaller/pdf-encrypt`, `@pdfsmaller/pdf-decrypt`, `PapaParse`, `marked`, `JSZip`, Web Crypto |
| **Developer, API & Code** | `#036–#060` | 25 | `DevCodeToolsA.tsx` (`#36–48`), `DevCodeToolsB.tsx` (`#49–60`) | `diff`, `js-yaml`, `cronstrue`, `PapaParse`, `marked`, `DOMParser`, `RegExp`, `Crypto` |
| **Cryptography & Security** | `#061–#070` | 10 | `CryptoSecurityTools.tsx` (`#61–70`) | `SubtleCrypto`, `Crypto.getRandomValues`, `bcryptjs`, Pure-TS RFC 1321 MD5 |
| **Financial & Calculators** | `#071–#085` | 15 | `FinancialTools.tsx` (`#71–85`) | Pure JS financial math, `localStorage` (Subscription Cost Tracker `#84`) |
| **Text, Writing & SEO** | `#086–#100` | 15 | `TextSeoTools.tsx` (`#86–100`) | `qrcode`, `jsbarcode`, local-only `speechSynthesis` (`localService === true`), on-device `SpeechRecognition` (`processLocally = true`) |

### 4.2 Discovery & Navigation Workflows
1. **Home Catalog (`src/app/page.tsx`):**
   - **Hero Wedge Shortcuts:** 5 curated high-frequency tools (`pdf-merger`, `json-formatter-validator`, `jwt-decoder`, `jpg-png-to-webp-converter`, `qr-code-generator`).
   - **Magic Paste & Drag-and-Drop Auto-Router (`toolPreferences.ts`):** Inspects pasted text (JWT, Base64 image URI, SVG, cURL, JSON, Bcrypt hash, 5-field Crontab, SQL, XML, IPv4/CIDR, URL, multi-email, YAML, fallback to Word Counter) or dropped files (PDF, SVG, WEBP, other images, CSV, fallback to SHA Hasher). Stores pasted text (up to 50 KB, 5-minute TTL) in `sessionStorage` (`qt_magic_payload_v1`) and routes directly to `/tools/[slug]`.
   - **Pinned & Recently Used Shelves:** Driven by `localStorage` (`qt_favorite_tools_v1`, `qt_recent_tools_v1` capped at 8).
   - **Category Filter & Paginated Grid:** Filters all 100 tools by name, description, category, or tech; renders in batches of `24` (`PAGE_SIZE = 24`).
2. **Command Palette (`CommandPalette.tsx`):** Global `Ctrl+K` / `Cmd+K` shortcut; prioritizes pinned/recent tools when query is empty; returns up to `12` matches.
3. **Local Workflow Finder (`AgenticChat.tsx`):** Drawer UI using a cached in-memory token + synonym expansion index (`SYNONYMS` map of ~55 intent terms) with `<5 ms` scoring and zero external network calls.

### 4.3 Zero-Server Workflow Sharing & Export
1. **Live State URL Hash (`urlState.ts` + `ToolWorkspace.tsx`):**
   - Serializes all non-sensitive DOM inputs (`input`, `textarea`, `select`) inside `#qt-workspace` (excluding `password`, `file`, `hidden`, `submit`, `button`, `readOnly`, and `data-no-share="true"`).
   - Encodes `{ v: 1, slug, controls }` as Base64URL into `#qt=<payload>` (hard limit: `12,000` JSON chars).
   - On page load or `hashchange`, `ToolWorkspace.tsx` uses a `MutationObserver` (15 s timeout, 60 ms settle delay) to wait for lazy `next/dynamic` engine mount, then sets values using native prototype setters + React's internal `_valueTracker` and synthetic `input`/`change` events.
2. **Offline QR Transfer (`OfflineQrModal.tsx`):** Generates a QR code locally via `qrcode` for `#qt=` URLs up to `1,800` chars. Guards against `localhost` / `127.0.0.1` origins (rewrites to `NEXT_PUBLIC_SITE_URL` if HTTPS, otherwise displays an actionable warning).
3. **1200×630 Canvas Result Card (`ShareCardModal.tsx` + `shareCard.ts`):** Scrapes visible metrics, color swatches, and text snippets from `#qt-workspace` and draws a branded PNG onto an HTML5 `<canvas>` for clipboard copy or download.

### 4.4 Offline PWA & Local Telemetry
- **Service Worker (`public/sw.js`):** Cache name `quicktools-vault-offline-v2`. Precaches `/`, `/manifest.webmanifest`, `/icon-192.png`, `/icon-512.png`, and `/vendor/pdfjs/pdf.worker.min.mjs`. Uses Network-First (pathname-keyed, hash-safe) for navigations and Cache-First in production (Network-First on localhost) for `/_next/static/*`, `/vendor/*`, `.png`, `.svg`.
- **Network Status Pill (`NetworkStatusPill.tsx`):** Registers `/sw.js`, listens to `online`/`offline` events (`Airplane Mode • Active` vs. `0 B Uploaded • Offline Ready`), and captures `beforeinstallprompt` to render an `Install App` button.
- **Local KPI Telemetry (`toolAnalytics.ts` + `ToolWorkspace.tsx` + `ToolKpiBar.tsx`):** Tracks `views`, `uses`, `clicks`, `shares`, and `lastUsedAt` per tool in `localStorage` (`qt_tool_kpis_v1`), synced across components via custom `window` event `qt:analytics-updated`. `uses` are inferred via click-capture regex matching action buttons/download links (2 s debounce) or debounced input changes (2 s idle / 30 s cooldown) for tools without explicit submit buttons.

---

## 5. Technologies, Frameworks, Tools & Integrations

### Production Dependencies (`package.json`)
| Package | Version | License / Role |
| :--- | :--- | :--- |
| `next` | `^16.4.6` | App Router framework, Turbopack bundler, `src/proxy.ts` security proxy |
| `react` / `react-dom` | `^19.3.0` | UI runtime |
| `pdfjs-dist` | `^6.5.438` | Apache-2.0 — PDF rendering & text extraction (local worker, `isEvalSupported: false`) |
| `pdf-lib` | `^1.17.1` | MIT — PDF creation, merging, splitting, stamping, redaction, invoices, certificates |
| `@pdfsmaller/pdf-encrypt` | `^1.2.0` | MIT — ISO 32000-2 AES-256 Acrobat-compatible PDF encryption |
| `@pdfsmaller/pdf-decrypt` | `^1.0.1` | MIT — PDF decryption |
| `bcryptjs` | `^3.0.3` | BSD-3-Clause — Salted Bcrypt hashing & verification |
| `jszip` | `^3.10.2` | MIT/GPLv3 dual (used under MIT) — Bulk ZIP packaging (favicons, sprites, PDF images, certificates) |
| `papaparse` | `^5.7.1` | MIT — CSV parsing/unparsing |
| `marked` | `^18.2.1` | MIT — Markdown-to-HTML rendering |
| `diff` | `^9.0.0` | BSD-3-Clause — Line/text diff computation |
| `js-yaml` | `^5.5.0` | MIT — YAML ↔ JSON conversion |
| `cronstrue` | `^3.44.0` | MIT — Crontab human-readable descriptions |
| `qrcode` | `^1.5.4` | MIT — Local QR code generation (Tool #98 & `OfflineQrModal`) |
| `jsbarcode` | `^3.12.3` | MIT — Local barcode generation (Tool #100) |
| `lucide-react` | `^1.59.0` | ISC — Inline SVG icon library (zero external icon fonts) |
| `clsx` / `tailwind-merge` | `^2.1.1` / `^3.7.0` | MIT — Tailwind class composition utilities |

### Dev & Verification Tooling
- **TypeScript:** `^5` (`strict: true`, `noEmit: true`)
- **Tailwind CSS:** `^4.3.5` (`@tailwindcss/postcss`, `@tailwindcss/turbopack`)
- **ESLint:** `^9` with `eslint-config-next@16.4.2`
- **Playwright:** `@playwright/test@^1.65.2` (Chromium HAR network egress audit)

### NPM Lifecycle Scripts
- `dev`: `npm run sync:pdfjs && next dev`
- `sync:pdfjs`: Copies `pdf.worker.min.mjs` into `public/vendor/pdfjs/` and deletes legacy v3 `.js` files
- `check:gates`: Enforces `config/scale-gates.json` thresholds against `src/config/tools.ts`
- `prebuild`: `npm run sync:pdfjs && npm run check:gates`
- `build`: `next build`
- `audit:cve`: `npm audit --audit-level=high --omit=dev`
- `sbom`: `node scripts/generate-sbom.mjs` -> `security/sbom.cyclonedx.json`
- `test:egress`: `npx playwright test tests/zero-egress.spec.ts` -> `security/zero-egress-audit.har` + `security/zero-egress-report.json`

---

## 6. Existing Business Logic, Processes & Dependencies

1. **CSP Nonce Injection Pipeline:** `src/proxy.ts` excludes static/vendor paths via `config.matcher`, generates a cryptographic per-request nonce (`crypto.randomUUID()` base64-encoded), sets `x-nonce` on forwarded request headers and `Content-Security-Policy` on the response. `src/app/tools/[slug]/page.tsx` reads `x-nonce` via `await headers()` to sign inline JSON-LD scripts.
2. **PDF Safety Invariant (`pdfHelpers.ts`):** Every `pdfjs-dist` load goes through `openSafePdfDocument()`, which lazily imports `pdfjs-dist`, pins `GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs'`, and enforces `isEvalSupported: false` to block `eval()` font execution (`CVE-2024-4367` defense-in-depth).
3. **Zero-Egress Audio Invariant (`TextSeoTools.tsx`):** TTS filters `speechSynthesis.getVoices()` strictly to `localService === true`; STT refuses cloud speech recognition and only activates if on-device `processLocally = true` is supported.
4. **Catalog Governance Process (`check-scale-gates.mjs` + `config/scale-gates.json`):** Runs automatically on `prebuild`. Counts `slug:` entries in `src/config/tools.ts`. Currently at `100` tools (Gate 0 active; Gate 1 warns at `250`, blocks at `300`; Gate 2 warns at `750`, blocks at `1,000`).
5. **Cross-Component Reactive State:** No Redux/Zustand store; components synchronize `localStorage` mutations via custom `window` events (`qt:prefs-updated`, `qt:analytics-updated`).

---

## 7. Original Documentation, Configurations & Implementation Decisions

### Existing Documentation
- **`README.md`:** Comprehensive QT-v2 overview covering verified security controls, technology mapping, all 100 tools, scale gates, proposed commercial packaging, and verification commands.
- **`AGENTS.md`:** Auto-generated Next.js 16 reminder to consult `node_modules/next/dist/docs/` for breaking changes.
- **In-App Legal/Compliance Pages:** `/privacy`, `/terms`, `/licenses`.

### Key Configuration Files
- **`next.config.ts`:** Minimal config (`poweredByHeader: false`).
- **`tsconfig.json`:** `target: "ES2017"`, `strict: true`, `moduleResolution: "bundler"`, `@/*` mapped to `./src/*`.
- **`playwright.config.ts`:** Sequential execution (`fullyParallel: false`, `timeout: 180_000`), starts `npm run start -- -H 127.0.0.1 -p 3000`.
- **`.env.local` (Legacy Configuration Debt):** Contains 12 unused environment variable keys from earlier/planned SaaS integrations (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `LEMONSQUEEZY_WEBHOOK_SECRET`, `NEXT_PUBLIC_LEMONSQUEEZY_URL`, `NEXT_PUBLIC_GISCUS_REPO`, `NEXT_PUBLIC_GISCUS_REPO_ID`, `NEXT_PUBLIC_GISCUS_CATEGORY`, `NEXT_PUBLIC_GISCUS_CATEGORY_ID`). None of these are referenced in `src/`.

### Key Original Design Decisions & Rationale
| ID | Decision | Rationale |
| :--- | :--- | :--- |
| **DD-01** | Per-request CSP nonce via `src/proxy.ts` + `force-dynamic` on `/tools/[slug]` | Guarantees browser-enforced `connect-src 'self'` zero-egress without weakening `script-src` to `'unsafe-inline'`. |
| **DD-02** | 9 monolithic category engine files (`next/dynamic`, `ssr: false`) | Rapidly shipped 100 tools while preventing initial bundle bloat on `/` and avoiding SSR crashes on browser-only APIs (Canvas, Web Crypto, MediaRecorder). |
| **DD-03** | DOM-level `#qt=` URL state serialization using React `_valueTracker` | Enabled zero-server state sharing across all 100 tools generically without rewriting each tool's internal React state hooks. |
| **DD-04** | Removal of Giscus comments and consumer social share widgets (`9ff314a`) | Eliminated third-party script/frame egress on `/tools/*` to satisfy enterprise security audits (`AS-QT-07`). |
| **DD-05** | Local-only keyword/synonym "Workflow Finder" instead of cloud LLM chat | Preserved 0-byte external egress and `<5 ms` offline latency while offering natural-language tool discovery. |
| **DD-06** | Capped 100–300 catalog with automated pre-build scale gates | Prevented low-value programmatic SEO doorway pages and forced architectural upgrades before scaling past 300/1,000 tools. |

---

## 8. Implementation Status Inventory (Baseline)

| Status | Item | Verification Evidence |
| :--- | :--- | :--- |
| **Verified Implemented** | 100 client-side micro-tools across 6 categories | `src/config/tools.ts`, 9 engine modules, Playwright 101-route audit (`PASS`) |
| **Verified Implemented** | Per-request CSP nonce & security headers (`src/proxy.ts`) | `tests/zero-egress.spec.ts` -> `security/zero-egress-report.json` (`missingCspCount: 0`) |
| **Verified Implemented** | Zero external-origin network requests on route load | `security/zero-egress-report.json` (`externalRequestCount: 0`, `pageErrorCount: 0`) |
| **Verified Implemented** | Local `pdfjs-dist@6.5.438` worker & `isEvalSupported: false` | `scripts/sync-pdfjs-worker.mjs`, `src/components/tools/engines/pdfHelpers.ts` |
| **Verified Implemented** | CycloneDX SBOM & Scale Gate pre-build enforcement | `security/sbom.cyclonedx.json` (73 components), `scripts/check-scale-gates.mjs` |
| **Verified Implemented** | PWA Offline Service Worker, Command Palette, Workflow Finder, Magic Paste, `#qt=` sharing, Offline QR, Canvas Share Card, Legal Pages | Source files present and wired into `Navbar.tsx`, `ToolActionBar.tsx`, `ToolWorkspace.tsx`, `Footer.tsx` |
| **Partially Developed / Unverified** | Functional correctness of all 100 individual tools | Tools are implemented in UI, but **no unit or E2E functional tests** exist beyond route-load smoke/egress checks |
| **Partially Developed** | `CUSTOM_TOOL_LOADERS` extensibility & per-category catalog split | Placeholder object exists in `ToolWorkspace.tsx`; catalog remains a single file (`src/config/tools.ts`) |
| **Planned / Not Implemented** | Commercial Editions (Team Compliance Edition, Enterprise Air-Gapped License) | Documented in `README.md` as "Pending Field Validation"; no Dockerfile, intranet bundle, licensing, or checkout flow exists |
| **Planned / Not Implemented** | Gate 1 & Gate 2 scalability upgrades (sharded catalog JSON, SW LRU 150-page cap) | Defined in `config/scale-gates.json` (`unlocked: false`) |

---

## 9. Existing Strengths, Weaknesses, Limitations & Technical Debt

### Strengths
- **Strong, Verifiable Security Posture:** Browser-enforced CSP nonces, automated Playwright HAR proof across all 101 routes, hardened `pdfjs-dist`, local-only speech APIs, and CycloneDX SBOM.
- **Zero Backend Complexity & Cost:** No database, auth server, or file-upload infrastructure to maintain or secure.
- **High Utility Density & Offline UX:** 100 working tools, offline PWA caching, Magic Paste routing, `Ctrl+K` navigation, and `#qt=` hash sharing.

### Weaknesses, Limitations & Technical Debt
1. **Monolithic Engine Files (~380 KB / ~9,800+ LOC across 9 files):** Each engine bundles 8–15 unrelated tools in a single component file (`switch (slug)`), making maintenance, refactoring, per-tool code-splitting, and isolated testing difficult.
2. **Zero Functional / Unit Test Coverage:** `tests/zero-egress.spec.ts` verifies HTTP 200, CSP headers, and zero page errors on initial load, but does **not** exercise tool inputs, file processing, cryptography outputs, PDF exports, or `#qt=` round-trips.
3. **Fragile DOM-Coupled Infrastructure:**
   - `urlState.ts` relies on DOM index positions (`idx`) and React's internal, undocumented `_valueTracker` property — any DOM reordering breaks existing `#qt=` links and React upgrades could break `_valueTracker`.
   - `ToolWorkspace.tsx` infers tool "runs" via English button-label regex heuristics (`SUBMIT_ACTION_REGEX`).
   - `shareCard.ts` scrapes generic DOM elements to build result cards.
4. **Forced Dynamic SSR on All Tool Routes (`force-dynamic`):** Because `src/proxy.ts` generates a per-request CSP nonce read by `headers()`, `/tools/[slug]` cannot be statically pre-rendered (SSG) or edge-cached at the HTML layer without sacrificing per-request nonces.
5. **Unbounded Service Worker Cache:** `public/sw.js` caches every visited page and asset without an LRU eviction cap (deferred to Gate 2).
6. **Residual Configuration & Asset Hygiene Debt:**
   - `.env.local` contains 12 unused legacy Supabase/Razorpay/LemonSqueezy/Giscus keys (risk of secret exposure if inadvertently committed or mismanaged).
   - `public/` retains 5 unused Create Next App template SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
   - `security/zero-egress-audit.har` occupies ~108.9 MB locally.
7. **Single-Device State Only:** Favorites, recents, KPIs, and Subscription Tracker (`#84`) data live solely in `localStorage` with no encrypted export/import backup mechanism.
8. **No Multi-Step Tool Chaining / Pipelines:** Tools operate in isolation; users must manually download output from one tool (e.g., PDF Merger) and re-upload it into another (e.g., PDF Redactor or Password Protect).

---

## 10. Dependencies, Constraints, Risks & Outstanding Issues

| Category | Description | Impact / Mitigation Notes |
| :--- | :--- | :--- |
| **Security Constraint** | Zero external egress (`connect-src 'self' blob: data:`) must never regress during transformations | Run `npm run test:egress` and `npm run audit:cve` after any dependency or UI change. |
| **Framework Constraint** | Next.js 16 breaking changes (`src/proxy.ts`, async `params` / `headers()`, Turbopack) | Follow `AGENTS.md` and `node_modules/next/dist/docs/` before modifying routing or middleware. |
| **Dependency Risk** | `urlState.ts` depends on React internal `_valueTracker` | Could silently break on future React 19.x / 20.x updates; should eventually migrate to declarative state adapters. |
| **Browser API Constraints** | On-device `SpeechRecognition` (`processLocally = true`) and `MediaRecorder` codecs vary significantly across Chromium, Safari, and Firefox | Features degrade gracefully or disable when unsupported, but cross-browser behavior is unverified in CI (Playwright runs Chromium only). |
| **Operational Risk** | `.env.local` holds unused third-party secret variable names (Supabase/Razorpay/LemonSqueezy) | Audit and purge unused credentials from local environment; ensure `.env.local` remains gitignored. |
| **Scale Constraint** | `src/config/tools.ts` ships all tool metadata to the client bundle; Gate 1 blocks at 300 tools | Architectural split required before expanding catalog past 250–300 tools. |
| **Packaging Gap** | Commercial self-hosted Docker / air-gapped offline release artifacts are advertised in `README.md` (as pending validation) but not yet built | Must be explicitly tracked as planned work until implemented and verified. |
