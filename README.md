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

### Quick Start (Self-Hosted Docker Compose)

```bash
git clone https://github.com/buildwithIntelligence/micro-tools.git
cd micro-tools
NEXT_PUBLIC_SITE_URL=http://localhost:3000 docker compose up -d --build
```

Runs as a hardened, non-root, read-only Node 24 Alpine container (`cap_drop: ALL`, `no-new-privileges`, built-in `HEALTHCHECK`, zero outbound internet required after build). See [`security/IT_SECURITY_PACKET.md`](./security/IT_SECURITY_PACKET.md) for the CycloneDX SBOM, Playwright HAR zero-egress proof (`101/101` routes, `0` external requests), and air-gapped `.tar` transfer instructions.

> **Evaluating for a work intranet or compliance-bound team?** Open a request in [GitHub Issues](https://github.com/buildwithIntelligence/micro-tools/issues/new) (or reach out directly) if you need a pre-built air-gapped `.tar` + SHA-256 bundle, security questionnaire assistance, or concierge intranet setup.

---

## Verified Security & Compliance Controls

- **Browser-Enforced Zero External Egress (`AS-QT-07` / `QT-G5`):** Next.js 16 `src/proxy.ts` stamps a per-request cryptographic CSP nonce on every page (`default-src 'self'; script-src 'self' 'nonce-<per-request>' 'strict-dynamic' 'wasm-unsafe-eval'; connect-src 'self' blob: data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'`).
- **Automated Playwright HAR Proof:** `npm run test:egress` visits `/` and all **100 `/tools/[slug]` routes** against a live production build, confirming HTTP 200 status, `connect-src 'self'` headers, **0 external-origin requests**, and **0 runtime page errors**, outputting `security/zero-egress-audit.har` and `security/zero-egress-report.json`.
- **Hardened PDF Engine (`TC-QT-05`):** Uses `pdfjs-dist@6.5.438` (`Apache-2.0`, clearing `CVE-2024-4367` and `CVE-2026-16633`) with a locally synced worker (`/vendor/pdfjs/pdf.worker.min.mjs`) and `isEvalSupported: false` enforced on every `getDocument()` call.
- **Acrobat-Compatible PDF Encryption & Local Vault (`TC-QT-13`):** Tool `#28` separates **(1) Standard PDF Password Protect** (ISO 32000-2 AES-256 via MIT-licensed `@pdfsmaller/pdf-encrypt` / `@pdfsmaller/pdf-decrypt`, opening natively in Adobe Acrobat, Chrome, Edge, and Preview) from **(2) Encrypted Local Vault (`.qtvault` AES-256-GCM)** with explicit decryption guidance.
- **Zero-Egress Audio Controls (`TC-QT-03`, `TC-QT-04`):** Text-to-Speech hard-filters `speechSynthesis.getVoices()` to `localService === true` OS voices only; Speech-to-Text permanently disables cloud recognition and only activates when the browser supports on-device `SpeechRecognition.processLocally = true`.
- **Clean Route Isolation (`TC-QT-07`, `TC-QT-12`):** Tool workspaces (`/tools/*`) ship with zero consumer social embeds, zero comment widgets, and zero external analytics scripts. Workflow templates share strictly via local `#qt=` Base64URL hash links (never transmitted to servers) and offline scannable QR codes.
- **Turnkey IT Security Packet Artifacts:**
  - `security/IT_SECURITY_PACKET.md` — Buyer-ready IT Security & Compliance Packet with air-gapped Docker deployment instructions.
  - `security/sbom.cyclonedx.json` — CycloneDX SBOM covering all 73 production components (permissive MIT / Apache-2.0 / BSD-3-Clause licenses; zero GPL/AGPL code).
  - `npm run audit:cve` — Automated `npm audit --audit-level=high --omit=dev` gate (**0 vulnerabilities**).
  - `security/zero-egress-audit.har` & `security/zero-egress-report.json` — Automated Chromium HAR audit proof.

---

## Technology Stack & Feature Mapping

| Capability / Feature | Technologies & APIs Used | Implementation Details |
| :--- | :--- | :--- |
| **Core Framework & Security Proxy** | Next.js 16.4.6 (App Router, Turbopack), React 19, TypeScript 5 | `src/proxy.ts` enforces per-request CSP nonces, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, and `Permissions-Policy`; `poweredByHeader: false` |
| **UI & Styling** | Tailwind CSS v4 (`@tailwindcss/postcss`), Lucide React | Responsive dark-slate interface, zero external fonts/CDNs |
| **Code-Splitting & Discovery** | `next/dynamic` (`ssr: false`), Paginated Grid (24/batch) | Two-tier lazy loading: 6 unified domain dispatchers → 100 per-slug `next/dynamic` tool chunks (`128` client JS chunks) + **Instant Local Command & Workflow Finder** (`<5 ms` client-side fuzzy/synonym index), `Ctrl+K` palette, and Magic Paste router |
| **Image & Media Processing** | HTML5 Canvas API, `MediaRecorder` API, `JSZip`, `pdf-lib` | WEBP/PNG/JPG conversion, chroma-key background removal, EXIF inspection/stripping, sprite sheets, screenshot redaction, screen recording |
| **PDF & Document Engine** | `pdf-lib` (`MIT`), `pdfjs-dist@6.5.438` (`Apache-2.0`), `@pdfsmaller/pdf-encrypt` & `pdf-decrypt` (`MIT`), `PapaParse`, `marked`, `JSZip`, Web Crypto | Merge, split, reorder, rotate, watermark, page numbering, PDF-to-images, images-to-PDF, Standard Acrobat AES-256 protect/unlock, `.qtvault` AES-GCM locker, **destructive pixel-flattened PDF redactor** (2.2x rasterization + stripped Info metadata), text extractor, invoices, bulk ZIP certificates |
| **Developer & Code Suite** | `diff`, `js-yaml`, `cronstrue`, `PapaParse`, `marked`, `DOMParser` | JSON/SQL/GraphQL/HTML/CSS/JS formatters, JWT decoder, Regex tester, cURL converter, JSON-to-TS, Diff checker, CIDR subnet & Chmod calculators |
| **Cryptography & Security** | Native Web Crypto (`SubtleCrypto`), `bcryptjs` (`BSD-3-Clause`), Pure-TS RFC 1321 MD5 | CSPRNG passwords, SHA-256/384/512, Bcrypt hash/verify, AES-256-GCM, RSA-2048/4096 PEM, HMAC, Diceware, entropy meter, `.htpasswd`; MD5/SHA-1 explicitly labeled *Legacy Checksum Only — Not for Security* |
| **B2B Workflow Sharing** | Base64URL `#qt=` hash, `MutationObserver`, `qrcode`, Canvas 2D | Zero-server workflow state URLs (auto-excluding passwords & local files), localhost-guarded offline QR transfer, 1200×630 Canvas PNG cards, clean link copy |
| **Offline PWA & Telemetry** | Service Worker (`public/sw.js`), `src/app/manifest.ts`, Local `localStorage` | Hash-safe runtime caching (v2 cache with local `pdf.worker.min.mjs`), live `Airplane Mode • Active` indicator, per-tool local KPI strip |
| **Automated Security & E2E Verification** | Playwright (`@playwright/test`), Node 24 test runner, `npm audit`, `npm sbom` | `npm run verify:fast`, `npm test` (18 unit + 100-route smoke + 7 flagship functional E2E incl. destructive PDF redaction canary), `npm run test:egress`, `npm run audit:cve`, and `npm run sbom` |

---

## 100 Verified Micro-Tools (6 Categories)

| # | Category | Count | Engine Module(s) | Representative Capabilities |
| :---: | :--- | :---: | :--- | :--- |
| **1** | **Image, Media & Graphics** | **20** (`#001–#020`) | `ImageMediaEngine.tsx` (`src/components/workspace/engines/image-media/tools/*`) | WEBP Converter, SVG Optimizer, Background Remover, Compressor, Favicon Pack, Glass/Neumorphism Builder, EXIF Viewer & Stripper, Color Palette Extractor, Watermark Adder, Resizer/Cropper, GIF-to-Video, Screen Recorder, ASCII Art, Mesh Gradients, Sprite Sheets, Meme & Screenshot Redactor, Base64 Image, SVG-to-PNG/PDF |
| **2** | **PDF & Document Processing** | **15** (`#021–#035`) | `PdfDocumentsEngine.tsx` (`src/components/workspace/engines/pdf-documents/tools/*`, `src/lib/pdf/pdf-helpers.ts`) | PDF Merger, Splitter/Extractor, Page Reorder & Rotator, Watermark Stamp, Page Numberer, PDF-to-Images ZIP (`pdfjs-dist@6.5.438`), Images-to-PDF, Standard Acrobat AES-256 Protect/Unlock & `.qtvault` Locker, Metadata Editor, Markdown-to-PDF/HTML, TXT/CSV-to-PDF, Blackout Redactor, Text Extractor, Invoice PDF, Bulk ZIP Certificates |
| **3** | **Developer, API & Code** | **25** (`#036–#060`) | `DevCodeEngine.tsx` (`src/components/workspace/engines/developer-code/tools/*`) | JSON Formatter/Validator, JWT Decoder, Regex Tester, Base64 & URL Codecs, HTML/CSS/JS Beautifier/Minifier, SQL Formatter, cURL Converter, UUID/ULID, JSON↔CSV, JSON-to-TS, Crontab Humanizer, NGINX/`.htaccess` Builder, GraphQL Prettifier, Flexbox/Grid Playground, Keycode Finder, Diff Checker, Git Commands, Chmod & CIDR Calculators, Box-Shadow Visualizer, XML/YAML Converters, JS Obfuscator, Markdown Live Editor |
| **4** | **Cryptography & Security** | **10** (`#061–#070`) | `CryptoSecurityEngine.tsx` (`src/components/workspace/engines/crypto-security/tools/*`) | Password Generator, SHA-256/384/512 Hasher, MD5/SHA-1 Legacy Checksums, Bcrypt Generator/Verifier, AES-256-GCM Text Encryptor, RSA-2048/4096 Keypair Generator, HMAC Signer, Diceware Passphrases, Password Strength Meter, `.htpasswd` Generator |
| **5** | **Financial & Calculators** | **15** (`#071–#085`) | `FinancialEngine.tsx` (`src/components/workspace/engines/financial/tools/*`) | Compound Interest, Mortgage/Loan Amortization, SaaS Runway & Burn Rate, Freelance Hourly Rate, Crypto DCA, PayPal/Stripe Fee Calculator, ROI Calculator, Salary/Tax Estimator, Break-Even Analysis, Affiliate Earnings, VAT/GST Tax, Dividend Yield, Inflation Impact, Subscription Tracker, LTV:CAC Ratio |
| **6** | **Text, Writing & SEO** | **15** (`#086–#100`) | `TextSeoEngine.tsx` (`src/components/workspace/engines/text-seo/tools/*`) | Word/Character/Density Counter, Case Converter, Placeholder Text, Meta & OpenGraph Previewer, URL Slug Generator, Duplicate Line Remover/Sorter, Local-Only Text-to-Speech, On-Device Speech-to-Text, Email & Domain Extractors, `robots.txt` Builder, XML Sitemap Builder, QR Generator, QR Reader, Barcode Generator |

---

## Self-Hosted Intranet & 1-Page "Forward to IT" Security Brief (`/intranet`)

Employees and IT leads can visit `/intranet` (or click **Ask IT to Self-Host** inside any tool) to:
- **Download a 1-Page "Forward to IT" PDF Security Brief** generated 100% locally in the browser (`pdf-lib`, zero external network requests), summarizing the `101/101` HAR zero-egress proof, CycloneDX SBOM (`73` components, `0` High/Critical CVEs), destructive PDF redaction canary proof, and hardened Docker Compose spec.
- **Copy an InfoSec-ready forwarding email** or open a **14-Day Docker Trial** request.

---

## Commercial Packaging (Self-Hosted Intranet Edition — Flat Site Licensing)

- **Free Public Edition:** Core single-file zero-egress browser tools (ad-free, no login).
- **Team Compliance Intranet:** `$950/yr` flat site license (unlimited internal users on a single intranet host, zero per-seat tracking) — all 100 tools + CVE-patched Node 24 Docker builds + IT Security Packet (SBOM, CVE report, HAR zero-egress proof, destructive PDF redaction proof).
- **Enterprise Air-Gapped:** `$3,600/yr` flat — multi-site deployment, signed offline `.tar` + `.sha256` bundles for disconnected VLANs, priority CVE patch turnaround, and reverse-proxy/SSO onboarding.

---

## Local Development, Security Audits & Verification

```bash
# 1. Install dependencies & Playwright browser
npm install
npx playwright install chromium

# 2. Fast local verification (TypeScript + ESLint + 18 unit tests)
npm run verify:fast

# 3. High/Critical CVE gate & CycloneDX SBOM
npm run audit:cve
npm run sbom

# 4. Production standalone build (auto-syncs local pdfjs-dist worker)
npm run build

# 5. Full E2E suite (100-tool smoke + 7 flagship functional tests incl. PDF redaction canary & /intranet) + HAR egress audit
npm test
npm run test:egress

# 6. Self-Hosted Docker Intranet Deployment (Standalone Node 24 Alpine, Non-Root, Zero Egress)
docker compose up -d --build
```

All generated security evidence artifacts are written to `security/`:
- `security/IT_SECURITY_PACKET.md`
- `security/sbom.cyclonedx.json`
- `security/zero-egress-report.json`
- `security/zero-egress-audit.har`