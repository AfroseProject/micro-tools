# QuickTools — Privacy-First, Airplane-Mode Client-Side Utility Suite

![Next.js](https://img.shields.io/badge/Next.js-16.4.6_(Turbopack)-000000?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Tools](https://img.shields.io/badge/Client--Side_Tools-100_Live-10B981)
![Privacy](https://img.shields.io/badge/Server_Uploads-0_Bytes-22C55E)
![PWA](https://img.shields.io/badge/PWA-Offline_Ready-6366F1)

**QuickTools** is a high-performance, 100% browser-local web application delivering **100 production-ready micro-tools** across six core verticals—Image & Media, PDF & Documents, Developer & API, Cryptography & Security, Financial Calculators, and Text & SEO.

Built with zero backend processing and zero external runtime CDNs, every file, document, token, and calculation executes entirely inside the user's browser memory. Once visited, tools continue operating in **Airplane Mode** via a runtime-caching Progressive Web App (PWA) Service Worker, backed by automated **Scalability Gates** designed to grow cleanly from 100 tools to 5,000 and 100,000+ tools.

---

## Executive Highlights (Client Validation Overview)

- **100% Browser-Local Execution (`0 Bytes Uploaded`):** Confidential PDFs, images, passwords, JWTs, and financial inputs never leave the user's device. Even `pdf.js` and its Web Worker are vendored locally (`/vendor/pdfjs/`) with zero third-party CDN calls.
- **Installable Offline PWA:** Runtime-caching Service Worker (`public/sw.js`), Web App Manifest (`src/app/manifest.ts`), and a live navbar status indicator that switches automatically to **`Airplane Mode • Active`** when connectivity drops.
- **Zero-Backend Viral Sharing Loop:**
  - **`#qt=` Live URL State Sharing:** Serializes tool inputs into Base64URL URL fragments (never transmitted to servers) with deterministic `MutationObserver` hydration and automatic exclusion of passwords and local files.
  - **Offline Device-to-Device QR State:** Encodes live `#qt=` states into scannable QR codes so cached devices can transfer pre-filled workspaces with zero internet.
  - **1200×630 Canvas Result Cards:** Generates branded dark-mode social PNG cards locally on HTML5 Canvas, auto-extracting live metrics, color swatches, or code outputs.
  - **Multi-Platform Social Share Bar:** One-click sharing across WhatsApp, Facebook, X, Snapchat, TikTok, Instagram, LinkedIn, Telegram, Reddit, Pinterest, Email, and direct link copy.
- **Retention & Discovery Engine:** Global `Ctrl+K` / `Cmd+K` Command Palette, Homepage **Magic Paste Auto-Router** (detects JWT, JSON, SQL, cURL, Cron, SVG, XML, IPv4, URLs, YAML, PDF, images, and CSV), Pinned Favorites, Recently Used history, and a local **Agentic AI Tool Finder** capable of single-tool lookup and multi-step workflow chaining.
- **Per-Tool Telemetry & Community Discussions:** Sparse `localStorage` KPI dashboard on every tool (Views, Used/Runs, Clicks, Shares, Pinned, Last Active) plus an on-demand **Giscus (GitHub Discussions)** comment system with an offline-safe local notes fallback.
- **Enterprise Scalability Guardrails:** Automated pre-build **Scalability Gates** (`config/scale-gates.json` + `scripts/check-scale-gates.mjs`) enforce architectural upgrades at 500, 5,000, and 10,000–45,000+ tools.

---

## Technology Stack & Feature Mapping

| Capability / Feature | Technologies & APIs Used | Implementation Details |
| :--- | :--- | :--- |
| **Core Framework & Routing** | Next.js 16.4.6 (App Router, Turbopack), React, TypeScript | Centralized registry (`src/config/tools.ts`) statically prerendering all 100 `/tools/[slug]` pages |
| **UI & Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide React | Responsive dark-slate design system, zero layout shift, inline SVG brand icons |
| **Performance Code-Splitting** | `next/dynamic` (`ssr: false`), Paginated Grid (24/batch) | Lazy-loads 9 category engine chunks on demand + `CUSTOM_TOOL_LOADERS` map for standalone `#101+` tools |
| **Image & Media Processing** | HTML5 Canvas API, `MediaRecorder` API, `JSZip`, `pdf-lib` | WEBP/PNG/JPG conversion, chroma-key background removal, EXIF inspection/stripping, sprite sheets, meme & screenshot redaction, screen recording |
| **PDF & Document Engine** | `pdf-lib`, vendored `pdf.js` (`3.11.174`), `PapaParse`, `marked`, `JSZip`, Web Crypto | Merge, split, reorder, rotate, watermark, page numbering, PDF-to-images, images-to-PDF, AES-256-GCM locker, blackout redactor, invoices, bulk ZIP certificates |
| **Developer & Code Suite** | `diff`, `js-yaml`, `cronstrue`, `PapaParse`, `marked`, `DOMParser` | JSON/SQL/GraphQL/HTML/CSS/JS formatters, JWT decoder, Regex tester, cURL converter, JSON-to-TS, Diff checker, CIDR subnet & Chmod calculators |
| **Cryptography & Security** | Native Web Crypto API (`SubtleCrypto`), `bcryptjs` | CSPRNG passwords, SHA-256/512, MD5/SHA-1, Bcrypt hash/verify, AES-256-GCM, RSA-2048 PEM keypairs, HMAC, Diceware, entropy strength meter, `.htpasswd` |
| **SEO & Social Indexing** | Next.js `MetadataRoute` (`sitemap.ts`, `robots.ts`), JSON-LD | Auto-generated 101-URL XML sitemap, canonical URLs, OpenGraph & Twitter cards, per-tool `WebApplication` schema |
| **Viral Sharing & Cards** | Base64URL `#qt=` hash, `MutationObserver`, `qrcode`, Canvas 2D | Zero-server live state URLs, offline scannable QR state transfer, 1200×630 PNG result cards, 11-platform social bar |
| **Agentic Tool Finder & Search** | Client-side inverted token/synonym index (`AgenticChat.tsx`, `CommandPalette.tsx`) | Natural-language intent routing & multi-step workflow recommendations across the catalog in <5 ms |
| **Telemetry & Retention** | Sparse `localStorage` / `sessionStorage`, Custom DOM Events | Tracks Views, debounced Runs (distinguishing action-button vs. live-compute tools), Clicks, Shares, Pins, and Recents |
| **Offline PWA & Privacy** | Service Worker (`public/sw.js`), `src/app/manifest.ts`, Navigator Online API | Hash-safe runtime caching for visited tools & vendored `pdf.js`; live `Airplane Mode • Active` indicator |
| **Community Discussions** | Giscus (GitHub Discussions) + Local Fallback (`ToolComments.tsx`) | On-demand loading preserves zero third-party network calls until explicitly requested by the user |
| **Scalability Governance** | Node.js Pre-build Gate Script (`scripts/check-scale-gates.mjs`) | Enforces `GATE_1`, `GATE_2`, and `GATE_3` architecture checkpoints automatically on every `npm run build` |

---

## 100 Implemented Micro-Tools (6 Categories)

Every tool is accessible at `/tools/<slug>` with dedicated SEO metadata, live telemetry, `#qt=` state sharing, PNG card export, social share buttons, and per-tool discussions.

| # | Category | Tool Count | Engine Module(s) | Representative Capabilities |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Image, Media & Graphics** | **20** (`#001–#020`) | `ImageMediaToolsA.tsx`, `ImageMediaToolsB.tsx` | WEBP Converter, SVG Optimizer, Background Remover, Compressor, Favicon Pack, Glass/Neumorphism Builder, EXIF Viewer & Stripper, Color Palette Extractor, Watermark Adder, Resizer/Cropper, GIF-to-Video, Screen Recorder, ASCII Art, CSS Mesh Gradients, Sprite Sheet Builder/Splitter, Meme Generator, Screenshot Redactor, Base64 Image Converter, SVG-to-PNG/PDF |
| **2** | **PDF & Document Processing** | **15** (`#021–#035`) | `PdfToolsA.tsx`, `PdfToolsB.tsx`, `pdfHelpers.ts` | PDF Merger, Splitter/Extractor, Page Reorder & Rotator, Watermark Stamp, Page Numberer, PDF-to-Images ZIP, Images-to-PDF, AES-256-GCM PDF Locker, Metadata Editor, Markdown-to-PDF/HTML, TXT/CSV-to-PDF, Blackout Redactor, Text Extractor, Invoice PDF Generator, Bulk CSV-to-ZIP Certificates Generator |
| **3** | **Developer, API & Code** | **25** (`#036–#060`) | `DevCodeToolsA.tsx`, `DevCodeToolsB.tsx` | JSON Formatter/Validator, JWT Decoder, Regex Tester, Base64 & URL Codecs, HTML/CSS/JS Beautifier/Minifier, SQL Formatter, cURL-to-Fetch/Axios/Python, UUID/ULID Generator, JSON↔CSV, JSON-to-TypeScript, Crontab Humanizer, NGINX/`.htaccess` Builder, GraphQL Prettifier, Flexbox/Grid Playground, Keycode Finder, Diff Checker, Git Command Generator, Chmod & IPv4 CIDR Calculators, Box-Shadow Visualizer, XML/YAML Converters, JS Obfuscator, Markdown Live Editor |
| **4** | **Cryptography & Security** | **10** (`#061–#070`) | `CryptoSecurityTools.tsx` | Password Generator, SHA-256/512 Hasher, MD5/SHA-1 Checksums, Bcrypt Generator/Verifier, AES-256-GCM Encryptor/Decryptor, RSA-2048 Keypair Generator, HMAC Signer, Diceware Passphrases, Password Strength & Entropy Meter, Apache `.htpasswd` Generator |
| **5** | **Financial & Calculators** | **15** (`#071–#085`) | `FinancialTools.tsx` | Compound Interest, Mortgage/Loan Amortization, SaaS Runway & Burn Rate, Freelance Hourly Rate, Crypto DCA, PayPal/Stripe Fee Calculator, ROI Calculator, Salary/Tax Estimator, Break-Even Analysis, Affiliate Earnings, VAT/GST Sales Tax, Dividend Yield, Inflation Impact, Subscription Cost Tracker, LTV:CAC Ratio |
| **6** | **Text, Writing & SEO** | **15** (`#086–#100`) | `TextSeoTools.tsx` | Word/Character/Density Counter, Case Converter, Lorem Ipsum, Meta & OpenGraph Previewer, URL Slug Generator, Duplicate Line Remover/Sorter, Text-to-Speech Reader, Speech-to-Text Dictation, Email & Domain Extractors, `robots.txt` Builder, XML Sitemap Builder, QR Code Generator, QR Code Reader, Barcode Generator |

---

## Project Architecture & Directory Layout

```text
micro-tools/
├── config/
│   └── scale-gates.json                  # Gate 1 (500), Gate 2 (5,000), Gate 3 (45,000) thresholds
├── public/
│   ├── sw.js                             # Runtime-caching, #qt=-safe offline PWA Service Worker
│   ├── icon-192.png                      # Generated PWA icon (192x192)
│   ├── icon-512.png                      # Generated PWA maskable icon (512x512)
│   └── vendor/pdfjs/                     # Vendored pdf.min.js & pdf.worker.min.js (zero CDN)
├── scripts/
│   ├── check-scale-gates.mjs             # Automated pre-build scalability gate enforcement
│   └── gen-pwa-icons.mjs                 # Zero-dependency PNG icon generator
└── src/
    ├── app/
    │   ├── layout.tsx                    # Global SEO, OpenGraph, Twitter & PWA viewport metadata
    │   ├── manifest.ts                   # Dynamic /manifest.webmanifest route
    │   ├── page.tsx                      # Hero wedge, Magic Paste, Pinned/Recents, 24-card grid
    │   ├── robots.ts                     # Dynamic /robots.txt
    │   ├── sitemap.ts                    # Dynamic /sitemap.xml (all 101 routes)
    │   └── tools/[slug]/page.tsx         # Shared tool shell (Workspace, KPIs, Share, Comments, Related)
    ├── components/
    │   ├── AgenticChat.tsx               # Client-side natural-language tool finder & workflow chainer
    │   ├── CommandPalette.tsx            # Global Ctrl+K / Cmd+K quick launcher (12-result cap)
    │   ├── Navbar.tsx                    # Sticky navigation, search trigger, AI Finder, Network Pill
    │   ├── NetworkStatusPill.tsx         # SW registration, Install App button & Airplane-Mode status
    │   ├── ShareButton.tsx               # Web Share API + desktop share popover
    │   └── tools/
    │       ├── OfflineQrModal.tsx        # Scannable #qt= offline QR transfer modal (localhost-guarded)
    │       ├── ShareCardModal.tsx        # 1200x630 Canvas PNG card customizer & downloader
    │       ├── SocialShareBar.tsx        # 11-platform social sharing bar with KPI tracking
    │       ├── ToolActionBar.tsx         # Pin, Share State (#qt=), QR State, Card PNG, Magic Paste bar
    │       ├── ToolComments.tsx          # On-demand Giscus global discussions + local fallback
    │       ├── ToolKpiBar.tsx            # Bottom 6-tile live telemetry strip per tool
    │       ├── ToolWorkspace.tsx         # Dynamic engine loader, smart Run tracker & #qt= hydrator
    │       └── engines/                  # 9 modular tool engine files + pdfHelpers.ts
    ├── config/
    │   ├── site.ts                       # Environment-aware production URL resolver
    │   └── tools.ts                      # Master 100-tool catalog & category definitions
    └── lib/
        ├── shareCard.ts                  # DOM metric/swatch extractor & 1200x630 Canvas renderer
        ├── toolAnalytics.ts              # Sparse localStorage KPI engine (Views/Runs/Clicks/Shares)
        ├── toolPreferences.ts            # Favorites, Recents & Magic Paste format detector
        └── urlState.ts                   # Base64URL #qt= serializer & React _valueTracker hydrator
```

---

## Future Scalability Roadmap (100 → 1,000 → 10,000 → 100,000+ Tools)

QuickTools enforces structured growth through **automated pre-build gates** (`npm run check:gates`, run automatically before `npm run build`). When `src/config/tools.ts` crosses a threshold, the build alerts or halts with the exact engineering checklist required to unlock the next tier:

| Gate | Trigger Threshold | Architecture Evolution Required to Unlock |
| :--- | :--- | :--- |
| **Gate 0 (Current)** | `1 – 499 tools` | **Active.** Static generation of all routes, 9 dynamic category chunks, client-side search/AI Finder, single XML sitemap, runtime PWA caching. |
| **Gate 1: Build & Bundle Split** | Warn: `400`<br>Block: `500` | 1. Register new standalone tools (`#101+`) via `CUSTOM_TOOL_LOADERS` or reusable engines.<br>2. Cap `generateStaticParams()` to the top 200–500 high-traffic tools and enable **On-Demand ISR** (`dynamicParams = true`).<br>3. Split `src/config/tools.ts` into per-category config modules. |
| **Gate 2: Edge Catalog & Recipe Engine** | Warn: `2,500`<br>Block: `5,000` | 1. Move catalog metadata out of client bundles into a Database / Edge KV / sharded JSON store.<br>2. Back `Cmd+K` and `AgenticChat` with an **Edge Search API** (Postgres FTS / Meilisearch / Typesense) while retaining offline search over cached tools.<br>3. Shift from 1-tool-per-component to **~200 Core Engines × Parameterized Recipes** (keeping 100% browser-local execution).<br>4. Add a 150-page LRU eviction policy inside `public/sw.js`. |
| **Gate 3: Multi-Sitemap & ISR Cost Shield** | Warn: `10,000`<br>Block: `45,000` | 1. Upgrade `src/app/sitemap.ts` to Next.js `generateSitemaps()` (splitting under Google's 50,000-URL limit per file).<br>2. Enforce tag-based/on-demand ISR revalidation to prevent crawler-driven ISR write spikes.<br>3. Enforce automated unique-preset SEO validation to prevent thin doorway pages before publishing up to **100,000+ tools**. |

---

## Local Development & Verification

### Prerequisites
- **Node.js 20+** and **npm**

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Run local development server (http://localhost:3000)
npm run dev

# 3. Run TypeScript strict check
npx tsc --noEmit

# 4. Run Scalability Gate audit manually
npm run check:gates

# 5. Build and test production PWA locally (required for full Service Worker testing)
npm run build
npm run start
```

### Optional: Enable Global Multi-User Comments (Giscus)

QuickTools requires **zero environment variables** to run and deploy. To switch the per-tool comment section from Local Mode to global multi-user GitHub Discussions across all tools, add these four public variables in Vercel (or `.env.local`):

```env
NEXT_PUBLIC_GISCUS_REPO=your-username/quicktools-discussions
NEXT_PUBLIC_GISCUS_REPO_ID=R_xxxxxxxxxx
NEXT_PUBLIC_GISCUS_CATEGORY=General
NEXT_PUBLIC_GISCUS_CATEGORY_ID=DIC_xxxxxxxxxx
```

---

## Client Validation Test Checklist (Production HTTPS)

1. **Zero-Upload Privacy & Zero-CDN Proof:** Open DevTools → **Network** on `/tools/pdf-to-images` and `/tools/pdf-merger`. Verify `pdf.min.js` loads from `/vendor/pdfjs/` and zero user file bytes are transmitted over the network.
2. **Airplane-Mode Offline Execution:** Visit `/tools/compound-interest-calculator` once on your live HTTPS URL until the navbar displays **`0 B Uploaded • Offline Ready`**. Switch device/DevTools to **Offline** — confirm the pill turns to **`Airplane Mode • Active`** and the tool continues running seamlessly.
3. **Live `#qt=` State Sharing & Mobile QR Transfer:** Modify inputs on any calculator or developer tool → click **Share State** (paste in a fresh tab to confirm instant hydration) and click **QR State** (scan on mobile to restore the exact state device-to-device).
4. **1200×630 Shareable PNG Card & Social Bar:** Click **Card PNG** to verify live metric/swatch extraction and PNG download; test WhatsApp, Facebook, X, Snapchat, and TikTok/Instagram share actions and confirm the **Shared** KPI increments live.
5. **Discovery, Retention & SEO:** Press `Ctrl+K` to jump between tools, test **Ask Tool Agent** with a multi-step prompt (e.g., *"strip GPS from photos and convert to WEBP"*), test **Magic Paste** on the homepage with a JSON or JWT string, and verify `/sitemap.xml` (101 URLs) and `/robots.txt`.