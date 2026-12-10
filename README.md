# QuickTools Vault (`QT-v2`) — Zero-Egress, Browser-Enforced Document & Data Workspace

![Next.js](https://img.shields.io/badge/Next.js-16.4.6_(Turbopack)-000000?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Tools](https://img.shields.io/badge/Client--Side_Tools-100_Verified-10B981)
![Zero Egress](https://img.shields.io/badge/External_Requests-0_(Playwright_HAR)-22C55E)
![CVEs](https://img.shields.io/badge/Prod_High%2FCritical_CVEs-0-22C55E)
![SBOM](https://img.shields.io/badge/CycloneDX_SBOM-73_Components-6366F1)

**QuickTools Vault (`QT-v2`)** is a browser-enforced, zero-external-egress utility suite delivering **100 production-ready client-side tools** across six categories—Image & Media, PDF & Documents, Developer & API, Cryptography & Security, Financial Calculators, and Text & SEO.

Designed for compliance-bound teams (legal, accounting, HR, healthcare administration, and security-conscious organizations) that are prohibited from uploading confidential files to cloud utilities, every route enforces a per-request nonce Content-Security-Policy (`connect-src 'self'`) via Next.js 16 `src/proxy.ts`, runs with zero third-party CDNs or embeds, and is continuously verified by automated Playwright HAR network audits, CycloneDX SBOM generation, and production CVE gates.

---

## Verified Security & Compliance Controls

- **Browser-Enforced Zero External Egress (`AS-QT-07` / `QT-G5`):** Next.js 16 `src/proxy.ts` stamps a per-request cryptographic CSP nonce on every page (`default-src 'self'; script-src 'self' 'nonce-<per-request>' 'strict-dynamic' 'wasm-unsafe-eval'; connect-src 'self' blob: data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`).
- **Automated Playwright HAR Proof:** `npm run test:egress` visits `/` and all **100 `/tools/[slug]` routes** against a live production build, confirming HTTP 200 status, `connect-src 'self'` headers, **0 external-origin requests**, and **0 runtime page errors**, outputting `security/zero-egress-audit.har` and `security/zero-egress-report.json`.
- **Hardened PDF Engine (`TC-QT-05`):** Uses `pdfjs-dist@6.5.438` (`Apache-2.0`, clearing `CVE-2024-4367` and `CVE-2026-16633`) with a locally synced worker (`/vendor/pdfjs/pdf.worker.min.mjs`) and `isEvalSupported: false` enforced on every `getDocument()` call.
- **Acrobat-Compatible PDF Encryption & Local Vault (`TC-QT-13`):** Tool `#28` separates **(1) Standard PDF Password Protect** (ISO 32000-2 AES-256 via MIT-licensed `@pdfsmaller/pdf-encrypt` / `@pdfsmaller/pdf-decrypt`, opening natively in Adobe Acrobat, Chrome, Edge, and Preview) from **(2) Encrypted Local Vault (`.qtvault` AES-256-GCM)** with explicit decryption guidance.
- **Zero-Egress Audio Controls (`TC-QT-03`, `TC-QT-04`):** Text-to-Speech hard-filters `speechSynthesis.getVoices()` to `localService === true` OS voices only; Speech-to-Text permanently disables cloud recognition and only activates when the browser supports on-device `SpeechRecognition.processLocally = true`.
- **Clean Route Isolation (`TC-QT-07`, `TC-QT-12`):** Tool workspaces (`/tools/*`) ship with zero consumer social embeds, zero comment widgets, and zero external analytics scripts. Workflow templates share strictly via local `#qt=` Base64URL hash links (never transmitted to servers) and offline scannable QR codes.
- **Turnkey IT Security Packet Artifacts:**
  - `security/sbom.cyclonedx.json` — CycloneDX SBOM covering all 73 production components (permissive MIT / Apache-2.0 / BSD-3-Clause licenses; zero GPL/AGPL code).
  - `npm run audit:cve` — Automated `npm audit --audit-level=high --omit=dev` gate (**0 vulnerabilities**).
  - `security/zero-egress-audit.har` & `security/zero-egress-report.json` — Automated Chromium HAR audit proof.

---

## Technology Stack & Feature Mapping

| Capability / Feature | Technologies & APIs Used | Implementation Details |
| :--- | :--- | :--- |
| **Core Framework & Security Proxy** | Next.js 16.4.6 (App Router, Turbopack), React 19, TypeScript 5 | `src/proxy.ts` enforces per-request CSP nonces, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`; `poweredByHeader: false` |
| **UI & Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide React | Responsive dark-slate interface, zero external fonts/CDNs |
| **Code-Splitting & Discovery** | `next/dynamic` (`ssr: false`), Paginated Grid (24/batch) | Lazy-loads 9 modular tool engines + **Instant Local Command & Workflow Finder** (`<5 ms` client-side fuzzy/synonym index), `Ctrl+K` palette, and Magic Paste router |
| **Image & Media Processing** | HTML5 Canvas API, `MediaRecorder` API, `JSZip`, `pdf-lib` | WEBP/PNG/JPG conversion, chroma-key background removal, EXIF inspection/stripping, sprite sheets, screenshot redaction, screen recording |
| **PDF & Document Engine** | `pdf-lib` (`MIT`), `pdfjs-dist@6.5.438` (`Apache-2.0`), `@pdfsmaller/pdf-encrypt` & `pdf-decrypt` (`MIT`), `PapaParse`, `marked`, `JSZip`, Web Crypto | Merge, split, reorder, rotate, watermark, page numbering, PDF-to-images, images-to-PDF, Standard Acrobat AES-256 protect/unlock, `.qtvault` AES-GCM locker, blackout redactor, text extractor, invoices, bulk ZIP certificates |
| **Developer & Code Suite** | `diff`, `js-yaml`, `cronstrue`, `PapaParse`, `marked`, `DOMParser` | JSON/SQL/GraphQL/HTML/CSS/JS formatters, JWT decoder, Regex tester, cURL converter, JSON-to-TS, Diff checker, CIDR subnet & Chmod calculators |
| **Cryptography & Security** | Native Web Crypto (`SubtleCrypto`), `bcryptjs` (`BSD-3-Clause`), Pure-TS RFC 1321 MD5 | CSPRNG passwords, SHA-256/384/512, Bcrypt hash/verify, AES-256-GCM, RSA-2048/4096 PEM, HMAC, Diceware, entropy meter, `.htpasswd`; MD5/SHA-1 explicitly labeled *Legacy Checksum Only — Not for Security* |
| **B2B Workflow Sharing** | Base64URL `#qt=` hash, `MutationObserver`, `qrcode`, Canvas 2D | Zero-server workflow state URLs (auto-excluding passwords & local files), localhost-guarded offline QR transfer, 1200×630 Canvas PNG cards, clean link copy |
| **Offline PWA & Telemetry** | Service Worker (`public/sw.js`), `src/app/manifest.ts`, Local `localStorage` | Hash-safe runtime caching (v2 cache with local `pdf.worker.min.mjs`), live `Airplane Mode • Active` indicator, per-tool local KPI strip |
| **Automated Security & Scale Gates** | Playwright (`@playwright/test`), `npm audit`, `npm sbom`, Node.js pre-build guard | `npm run test:egress`, `npm run audit:cve`, `npm run sbom`, and `npm run check:gates` (`config/scale-gates.json`) |

---

## 100 Verified Micro-Tools (6 Categories)

| # | Category | Count | Engine Module(s) | Representative Capabilities |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Image, Media & Graphics** | **20** (`#001–#020`) | `ImageMediaToolsA.tsx`, `ImageMediaToolsB.tsx` | WEBP Converter, SVG Optimizer, Background Remover, Compressor, Favicon Pack, Glass/Neumorphism Builder, EXIF Viewer & Stripper, Color Palette Extractor, Watermark Adder, Resizer/Cropper, GIF-to-Video, Screen Recorder, ASCII Art, Mesh Gradients, Sprite Sheets, Meme & Screenshot Redactor, Base64 Image, SVG-to-PNG/PDF |
| **2** | **PDF & Document Processing** | **15** (`#021–#035`) | `PdfToolsA.tsx`, `PdfToolsB.tsx`, `pdfHelpers.ts` | PDF Merger, Splitter/Extractor, Page Reorder & Rotator, Watermark Stamp, Page Numberer, PDF-to-Images ZIP (`pdfjs-dist@6.5.438`), Images-to-PDF, Standard Acrobat AES-256 Protect/Unlock & `.qtvault` Locker, Metadata Editor, Markdown-to-PDF/HTML, TXT/CSV-to-PDF, Blackout Redactor, Text Extractor, Invoice PDF, Bulk ZIP Certificates |
| **3** | **Developer, API & Code** | **25** (`#036–#060`) | `DevCodeToolsA.tsx`, `DevCodeToolsB.tsx` | JSON Formatter/Validator, JWT Decoder, Regex Tester, Base64 & URL Codecs, HTML/CSS/JS Beautifier/Minifier, SQL Formatter, cURL Converter, UUID/ULID, JSON↔CSV, JSON-to-TS, Crontab Humanizer, NGINX/`.htaccess` Builder, GraphQL Prettifier, Flexbox/Grid Playground, Keycode Finder, Diff Checker, Git Commands, Chmod & CIDR Calculators, Box-Shadow Visualizer, XML/YAML Converters, JS Obfuscator, Markdown Live Editor |
| **4** | **Cryptography & Security** | **10** (`#061–#070`) | `CryptoSecurityTools.tsx` | Password Generator, SHA-256/384/512 Hasher, MD5/SHA-1 Legacy Checksums, Bcrypt Generator/Verifier, AES-256-GCM Text Encryptor, RSA-2048/4096 Keypair Generator, HMAC Signer, Diceware Passphrases, Password Strength Meter, `.htpasswd` Generator |
| **5** | **Financial & Calculators** | **15** (`#071–#085`) | `FinancialTools.tsx` | Compound Interest, Mortgage/Loan Amortization, SaaS Runway & Burn Rate, Freelance Hourly Rate, Crypto DCA, PayPal/Stripe Fee Calculator, ROI Calculator, Salary/Tax Estimator, Break-Even Analysis, Affiliate Earnings, VAT/GST Tax, Dividend Yield, Inflation Impact, Subscription Tracker, LTV:CAC Ratio |
| **6** | **Text, Writing & SEO** | **15** (`#086–#100`) | `TextSeoTools.tsx` | Word/Character/Density Counter, Case Converter, Placeholder Text, Meta & OpenGraph Previewer, URL Slug Generator, Duplicate Line Remover/Sorter, Local-Only Text-to-Speech, On-Device Speech-to-Text, Email & Domain Extractors, `robots.txt` Builder, XML Sitemap Builder, QR Generator, QR Reader, Barcode Generator |

---

## Capped Catalog Governance & Scalability Gates

QuickTools Vault retires mass programmatic SEO pages in favor of a **capped, high-utility catalog of 100–300 verified tools and compliance workflows** (`TC-QT-11` / `AS-QT-06`). Automated pre-build checkpoints in `config/scale-gates.json` enforce quality before expansion:

| Gate | Trigger Threshold | Requirements to Open Gate |
| :--- | :--- | :--- |
| **Gate 0 (Active)** | `1 – 299 tools` | Current production architecture: 100 verified tools, `src/proxy.ts` CSP nonces, automated Playwright HAR zero-egress test, CycloneDX SBOM, and `npm audit` CVE gate. |
| **Gate 1** | Warn: `250` / Block: `300` | Pass 20-of-20 unique-value SEO review (`AS-QT-06`), route `#101+` tools via standalone lazy loaders or parameterized compliance workflow engines, and split `src/config/tools.ts` into per-category modules. |
| **Gate 2** | Warn: `750` / Block: `1,000` | Move catalog metadata to sharded static JSON or Edge KV, add LRU eviction (150-page cap) to `public/sw.js`, and pass full Playwright HAR verification across all new routes. |

---

## Commercial Packaging (`QT-v2` Blueprint — Pending Field Validation)

- **Free Public Edition:** Core single-file zero-egress browser tools (ad-free, no login).
- **Team Compliance Edition (Ratified Test Price):** `5–15 seats` at `$19/seat/mo` (`$1,140/yr` at 5-seat minimum) or `$190/seat/yr` prepaid (`$950/yr` at 5 seats) — self-hosted Docker/intranet deployment or dedicated zero-egress subdomain + IT Security Packet (SBOM, CVE report, HAR proof).
- **Enterprise Air-Gapped License (Ratified Test Price):** `$3,600/yr` flat for `16–50 seats` — signed offline release artifacts, custom compliance workflows, and priority SLA.

---

## Local Development, Security Audits & Verification

```bash
# 1. Install dependencies & Playwright browser
npm install
npx playwright install chromium

# 2. Sync local pdfjs-dist worker & check scalability gates
npm run sync:pdfjs
npm run check:gates

# 3. Strict TypeScript check, High/Critical CVE gate & CycloneDX SBOM
npx tsc --noEmit
npm run audit:cve
npm run sbom

# 4. Production build
npm run build

# 5. Automated Playwright HAR Zero-Egress audit across all 100 tools
npm run test:egress
```

All generated security evidence artifacts are written to `security/`:
- `security/sbom.cyclonedx.json`
- `security/zero-egress-report.json`
- `security/zero-egress-audit.har`