# QuickTools Vault (`QT-v2`) — IT Security & Compliance Packet

> **Package:** Self-Hosted Docker Intranet Edition (`Team Compliance` MSP) | **Evidence Date:** `2026-12-14`
>
> All security metrics in this packet are derived directly from verifiable repository artifacts and automated test outputs. No unverified claims are included.

---

## 1. Executive Security Summary

QuickTools Vault (`QT-v2`) is a **100% browser-local utility suite** delivering **100 document, media, developer, cryptography, financial, and SEO tools** with **zero server-side file processing, zero backend database, zero third-party CDNs, and browser-enforced zero external egress**.

| Security & Compliance Control | Verified Status | Evidence Artifact |
| :--- | :---: | :--- |
| **External Network Egress** | **0 external requests** across 101 routes (`/` + 100 tools) | `security/zero-egress-report.json` (`2026-12-14T00:41:13Z`) |
| **CSP Nonce Enforcement (`AS-QT-07` / `QT-G5`)** | **101/101 routes** enforce strict per-request nonce CSP | `src/proxy.ts`, `security/zero-egress-report.json` |
| **Runtime Page Errors** | **0 page errors** across 101 routes | `security/zero-egress-report.json`, `tests/e2e/tools-smoke.spec.ts` |
| **Production CVE Gate (`High` / `Critical`)** | **0 vulnerabilities** (`npm audit --audit-level=high --omit=dev`) | `npm run audit:cve` (`2026-12-14`) |
| **Production SBOM & Licensing** | **73 production components** (MIT / Apache-2.0 / BSD-3-Clause / ISC; **0 GPL/AGPL**) | `security/sbom.cyclonedx.json` (`2026-12-14`) |
| **Hardened PDF Engine (`TC-QT-05`)** | `pdfjs-dist@6.5.438` local worker (`/vendor/pdfjs/pdf.worker.min.mjs`) + `isEvalSupported: false` | `src/lib/pdf/pdf-helpers.ts`, `scripts/build/sync-pdfjs-worker.mjs` |
| **Destructive PDF Redaction** | Pixel-flattened (`2.2x` Canvas → JPEG `0.92`) into fresh `PDFDocument` with Info metadata stripped; canary text unextractable via `pdfjs-dist` and raw bytes | `src/components/workspace/engines/pdf-documents/tools/PdfRedactor.tsx`, `tests/e2e/flagship-functional.spec.ts` |
| **Local-Only Audio/Speech (`TC-QT-03`/`04`)** | TTS filters `localService === true`; STT blocks cloud recognition (`processLocally = true` only) | `src/components/workspace/engines/text-seo/tools/` |

---

## 2. Browser-Enforced Zero-Egress Architecture (`src/proxy.ts`)

Every HTML route is intercepted by Next.js 16 `src/proxy.ts`, which generates a fresh cryptographic Base64 UUID nonce (`x-nonce`) per request and emits the following security headers:

- `Content-Security-Policy`: `default-src 'self'; script-src 'self' 'nonce-<per-request>' 'strict-dynamic' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; media-src 'self' blob: data:; worker-src 'self' blob:; connect-src 'self' blob: data:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'`
- `Referrer-Policy: no-referrer`
- `X-Content-Type-Options: nosniff`
- `Permissions-Policy`: restricts geolocation, camera/microphone (except where explicitly invoked locally), and third-party sensors.
- `X-Powered-By`: disabled (`poweredByHeader: false` in `next.config.ts`).

### Zero-Server Workflow Sharing & Data Handling
- **Files & Inputs:** Processed strictly inside browser memory (Canvas API, Web Crypto `SubtleCrypto`, `pdf-lib`, local `pdfjs-dist` Web Worker). Closing or refreshing a tab discards in-memory buffers.
- **URL Fragment Sharing (`#qt=`):** Non-sensitive tool settings serialize into the URL hash fragment (`#qt=...`), which per RFC 3986 is never transmitted in HTTP requests. Password fields, file inputs, and read-only outputs are automatically excluded (`src/lib/sharing/url-state.ts`).
- **Local Storage:** Pinned favorites, recent tools (max 8), and per-tool usage counters are stored strictly in browser `localStorage` with zero server telemetry.

---

## 3. Automated Verification & Supply-Chain Evidence

Buyers and IT security reviewers can independently reproduce every audit check locally or inside CI (`.github/workflows/ci.yml`):

```bash
# 1. Verify production dependency CVE gate (High/Critical)
npm run audit:cve

# 2. Regenerate CycloneDX production SBOM (73 components)
npm run sbom

# 3. Build production bundle & verify 100-tool scale gates
npm run prebuild && npm run build

# 4. Run unit tests + 100-route smoke + flagship interactive functional E2E tests
npm test

# 5. Run full Playwright HAR zero-egress proof across 101 routes
npm run test:egress
```

### Latest Recorded HAR Audit Summary (`security/zero-egress-report.json`)
- **Audit ID:** `AS-QT-07 / QT-G5`
- **Timestamp:** `2026-12-14T00:41:13.449Z`
- **Routes Audited:** `101` (`/` + `100` `/tools/[slug]` routes)
- **External Requests Detected:** `0`
- **Missing CSP Headers:** `0`
- **Page Errors:** `0`
- **Verdict:** **`PASS`**

---

## 4. Self-Hosted & Air-Gapped Docker Intranet Deployment

QuickTools Vault packages as a self-contained **Node 24 Alpine** standalone container (`output: 'standalone'`, non-root user `nextjs:nodejs` UID `1001`, read-only root filesystem, `no-new-privileges`, `cap_drop: ALL`, built-in `HEALTHCHECK`, and `NEXT_TELEMETRY_DISABLED=1`).

### Option A: Standard Intranet Build & Run
```bash
# Build and start on http://localhost:3000 (override port via QUICKTOOLS_PORT)
NEXT_PUBLIC_SITE_URL=https://tools.internal.corp docker compose up -d --build

# Verify container health
docker compose ps
```

### Option B: Air-Gapped Offline Transfer (Zero Internet on Target Host)
1. **On a connected build machine:**
   ```bash
   docker build -t quicktools-vault:intranet .
   docker save -o quicktools-vault-intranet.tar quicktools-vault:intranet
   sha256sum quicktools-vault-intranet.tar > quicktools-vault-intranet.tar.sha256
   ```
2. **Transfer `quicktools-vault-intranet.tar` + `.sha256` + `docker-compose.yml` to the air-gapped intranet host:**
   ```bash
   sha256sum -c quicktools-vault-intranet.tar.sha256
   docker load -i quicktools-vault-intranet.tar
   docker compose up -d --no-build
   ```
3. **Firewall Verification:** The running container requires **no outbound internet access** (runs on a Docker `--internal` network behind an internal reverse proxy or on an egress-blocked VLAN; only inbound HTTP/HTTPS from internal browsers to port `3000` is required).
