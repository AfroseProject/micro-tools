# Blueprint_Current — Canonical Idea, Architecture & Transformation Blueprint

> **LIVING CANONICAL IDEA & ARCHITECTURAL RECORD (`v2.9.0`)**
>
> This document is the single, continuously maintained institutional record for the **QuickTools Vault (`QT-v2` / `micro-tools`)** workspace. It synthesizes all verified workspace code, configurations, legal/compliance pages, security artifacts, and strategic proposals into one coherent, self-contained reference. *(Note: The `.eng-os/` governance bureaucracy and `config/scale-gates.json` were retired in `6161511` by Owner authorization in favor of standard, fast-paced product development.)*
>
> **Immutable Baseline:** [`Blueprint_Old.md`](./Blueprint_Old.md) (`9ff314a` — never overwritten) | **Visual Map:** [`Visual_Blueprint.md`](./Visual_Blueprint.md) | **Agent Rules:** [`AGENTS.md`](./AGENTS.md)

### Epistemic Classification Legend
To prevent assumptions or proposals from being mistaken for implemented reality, every claim in this document is explicitly distinguished:
- **`[VERIFIED]`** — Confirmed directly in workspace source files, configuration, or passing automated verification commands.
- **`[OWNER DECISION]`** — Explicitly approved, declined, or constrained by the workspace owner.
- **`[PROPOSAL / UNVALIDATED]`** — Conceptual possibility, commercial hypothesis, or roadmap item documented in workspace files but **not yet implemented or market-validated**.
- **`[GAP / CONTRADICTION]`** — Identified discrepancy, technical debt, missing component, or open question discovered during workspace-wide audit.

---

## 1. Document Evolution History & Sync Status

| Version | Date | Git Ref | Summary of Evolution & Source Files Synthesized | Synced With `Visual_Blueprint.md` |
| :--- | :--- | :--- | :--- | :---: |
| **v1.0.0-baseline** | `2026-12-13` | `9ff314a` | Initialized living blueprint from immutable baseline (`Blueprint_Old.md`). Zero code transformations applied. | Yes (`v1.0.0-baseline`) |
| **v1.1.0** | `2026-12-13` | `9ff314a+local` | **CHG-001 (`TASK-001`):** Implemented AI Engineering OS Foundation (`AGENTS.md` L1–L5 charter, `.eng-os/*` registries/state/audit log, `scripts/governance/eng-os.mjs`, `eng:*` npm scripts). | Yes (`v1.1.0`) |
| **v1.2.0** | `2026-12-13` | `9ff314a+local` | **CHG-002 (`TASK-010`):** Restructured workspace into domain layout (`src/app/(legal)/`, `src/lib/{analytics,pdf,preferences,sharing}/`, `src/components/{discovery,layout,sharing,workspace/engines/*}/`, `scripts/{build,governance,security}/`, `tests/e2e/`); renamed `AgenticChat.tsx` → `WorkflowFinder.tsx`; removed 5 unused starter SVGs from `public/`. | Yes (`v1.2.0`) |
| **v1.3.0** | `2026-12-14` | `9ff314a+local` | **CHG-003 (`TASK-011`):** Split monolithic tool registry into 6 per-category modules + `types.ts` + barrel `index.ts` under `src/config/tools/`. Recorded Owner decision declining `APR-001` / deferring `TASK-002` (`.env.local` untouched). | Yes (`v1.3.0`) |
| **v1.4.0** | `2026-12-14` | `9ff314a+local` | **CHG-004 (`TASK-003`):** Added zero-dependency Node 24 native unit tests (`tests/unit/*`, 14/14 pass) and Playwright 100-tool E2E smoke test (`tests/e2e/tools-smoke.spec.ts`, 100/100 routes pass). | Yes (`v1.4.0`) |
| **v1.5.0** | `2026-12-14` | `9ff314a+local` | **CHG-005 (Workspace-Wide Synthesis):** Consolidated all product, legal, security, commercial, and AI Engineering OS fragments from `README.md`, `AGENTS.md`, `.eng-os/*`, `src/app/(legal)/*`, `config/scale-gates.json`, `security/*`, and `src/*` into this single canonical idea & architecture document; reconciled stale sections and logged doc-vs-code contradictions. | Yes (`v1.4.0` diagrams current) |
| **v1.6.0** | `2026-12-14` | `9ff314a+local` | **CHG-006 (`TASK-004` Category 1/6 + `README.md` Sync):** Synced `README.md` paths to `CHG-002`/`CHG-003` layout (clearing §8.2 drift) and decomposed `FinancialEngine.tsx` (546 LOC) into `shared.tsx` + 15 per-tool modules under `src/components/workspace/engines/financial/tools/` + 42-line dispatcher. Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test` (14 unit + 100 E2E routes), and `eng:verify`. | Yes (`v1.6.0`) |
| **v1.7.0** | `2026-12-14` | `9ff314a+local` | **CHG-007 (`TASK-004` Categories 2/6 & 3/6):** Decomposed `CryptoSecurityEngine.tsx` (1,362 LOC → `shared.tsx` + 10 per-tool modules + 31-line dispatcher) and `TextSeoEngine.tsx` (1,334 LOC → `shared.tsx` + 15 per-tool modules + 42-line dispatcher). 3/6 categories (40/100 tools) now modular; verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Yes (`v1.7.0`) |
| **v1.8.0** | `2026-12-14` | `9ff314a+local` | **CHG-008 (`TASK-004` Category 4/6 — `pdf-documents`):** Decomposed `PdfDocumentsEngineA.tsx` (1,240 LOC) + `PdfDocumentsEngineB.tsx` (1,088 LOC) into `shared.tsx` + 15 per-tool modules under `pdf-documents/tools/` and consolidated into a single 42-line `PdfDocumentsEngine.tsx` dispatcher (updating `ToolWorkspace.tsx`). 4/6 categories (55/100 tools) now modular; verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Yes (`v1.8.0`) |
| **v1.9.0** | `2026-12-14` | `9ff314a+local` | **CHG-009 (`TASK-004` Category 5/6 — `developer-code`):** Decomposed `DevCodeEngineA.tsx` (1,128 LOC) + `DevCodeEngineB.tsx` (947 LOC) into `shared.tsx` + 25 per-tool modules under `developer-code/tools/` and consolidated into a single 61-line `DevCodeEngine.tsx` dispatcher (updating `ToolWorkspace.tsx`, removing legacy A/B files). 5/6 categories (80/100 tools) now modular; verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Yes (`v1.9.0`) |
| **v2.0.0** | `2026-12-14` | `9ff314a+local` | **CHG-010 (`TASK-004` Complete — Category 6/6 `image-media`):** Decomposed `ImageMediaEngineA.tsx` (1,157 LOC) + `ImageMediaEngineB.tsx` (1,237 LOC) into `shared.tsx` + 20 per-tool modules under `image-media/tools/` and consolidated into a single 51-line `ImageMediaEngine.tsx` dispatcher (updating `ToolWorkspace.tsx`, removing legacy A/B files). **All 6/6 categories (100/100 tools) are now modular under 6 unified domain dispatchers; `TASK-004` closed as Verified.** | Yes (`v2.0.0`) |
| **v2.1.0** | `2026-12-14` | `9ff314a+local` | **CHG-011 (`TASK-012` — Per-Tool Dynamic Code Splitting):** Replaced static tool imports across all 6 domain dispatchers (`ImageMediaEngine`, `PdfDocumentsEngine`, `DevCodeEngine`, `CryptoSecurityEngine`, `FinancialEngine`, `TextSeoEngine`) with per-slug `next/dynamic(..., { ssr: false, loading: () => <ToolLoadingFallback /> })` using shared `ToolLoadingFallback.tsx`. Turbopack emits **128 separate client JS chunks**; verified via `tsc`, `lint`, `prebuild`, `build`, `npm test` (14 unit + 100 E2E routes), and `eng:verify`. | Yes (`v2.1.0`) |
| **v2.2.0** | `2026-12-14` | `9ff314a+local` | **CHG-012 (Workspace-Wide Synthesis & Reconciliation Pass):** Audited all `189` non-generated workspace files (`src/`, `.eng-os/`, `config/`, `scripts/`, `security/`, `tests/`, `public/`, root docs); reconciled stale `v1.5.0` headers/tree/evidence tables in `Blueprint_Current.md`, recorded `ADR-006` (6-domain modular engine decomposition) and `ADR-007` (per-slug `next/dynamic` code splitting), and logged newly surfaced doc-vs-code drift in `KNW-014`, `Visual_Blueprint.md` §1/§3, and `README.md`. | Pending §1/§3 diagram refresh (logged in §8.2) |
| **v2.3.0** | `2026-12-14` | `9ff314a+local` | **CHG-013 (Idea Completeness & Documentation Audit — Docs Only):** Added §2.4 (End-to-End Customer & Buyer Journeys) and §2.5 (Product Portfolio, Monetisation & MSP Starting-Point Assessment); cleared doc-vs-code drift in `Visual_Blueprint.md` §1/§3, `.eng-os/OPERATING_MODEL.md`, `.eng-os/knowledge-index.json` (`KNW-014`), and `README.md`; explicitly documented absence of external `ICM–PISDM` / `MSP` / `Product Transformation Master Plan` artifacts. Zero application code modified. | Yes (`v2.3.0`) |
| **v2.4.0** | `2026-12-14` | `9ff314a+local` | **CHG-014 (Owner Decisions + Security Evidence Refresh + `TASK-006` CI Pipeline):** Recorded Owner decisions locking `Blueprint_Current.md` + `.eng-os/OPERATING_MODEL.md` as sole master spec and selecting Option (a) Self-Hosted Docker Intranet Edition (`Team Compliance`) as target MSP direction (`TASK-009` remains Deferred); refreshed `security/zero-egress-report.json` (`101` routes, `0` external reqs, `0` missing CSP, `0` page errors) + `security/sbom.cyclonedx.json` (`73` comps) + `audit:cve` (`0` vulns); implemented `.github/workflows/ci.yml` (`TASK-006` Verified). | Yes (`v2.3.0` diagrams current) |
| **v2.5.0** | `2026-12-14` | `9ff314a+local` | **CHG-015 (Universal Idea Completeness & Documentation Audit — Docs Only):** Expanded §2.5 with structured business model, cost drivers, distribution channels, and honest unit-economics validation status; synced §3.1 (`190` files including `.github/workflows/ci.yml`), §4 matrix, `Visual_Blueprint.md` (`v2.5.0`), and `.eng-os/OPERATING_MODEL.md` (`v1.2.0`, `TASK-006` Verified). Zero code modified. | Yes (`v2.5.0`) |
| **v2.6.0** | `2026-12-14` | `9ff314a+local` | **CHG-016 (`TASK-005` Verified — Phase 4 100% Complete + Phase 5 Sequenced):** Removed React internal `_valueTracker` coupling from `src/lib/sharing/url-state.ts`; introduced declarative `v2` `ToolStateAdapter` registry (`registerToolStateAdapter`, `hasToolStateAdapter`, `getSharedFieldCount`) with backward-compatible `v1` semantic-key DOM fallback; added unit tests (`16/16` pass) + `100/100` E2E smoke pass; recorded `ADR-008`. Queued `TASK-009` (Option (a) Docker Intranet Edition + 3–5 flagship interactive E2E tests) as Approved primary Phase 5 deliverable; marked `TASK-007` Deferred. | Yes (`v2.6.0`) |
| **v2.7.0** | `2026-12-14` | `9ff314a+local` | **CHG-017 (`TASK-009` Verified — Phase 5 MSP Delivery & Flagship Functional E2E):** Enabled `output: 'standalone'` in `next.config.ts` (`.next/standalone/server.js` verified); added multi-stage non-root Node 24 `Dockerfile`, `.dockerignore`, `docker-compose.yml`, and buyer-ready `security/IT_SECURITY_PACKET.md`; added 5-tool interactive functional E2E spec (`tests/e2e/flagship-functional.spec.ts`: AES-256 round-trip, JSON format/validate/minify, Compound Interest live math, SVG optimizer, TXT/CSV→`%PDF` download). Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test` (`16` unit + `6` E2E specs), and `eng:verify`. *(Host note: Docker CLI not installed on this Windows host; Dockerfile/Compose syntax, hardening, and standalone server output verified.)* | Yes (`v2.7.0`) |
| **v2.8.0** | `2026-12-14` | `ca7b744+docs` | **CHG-018 (Post-`v2.7.1` Sync + Venture Validation Audit & `$0`-Code Validation Kit — Docs Only):** Reconciled `v2.7.1` (`ca7b744`) security hardening (`src/lib/security/sanitize-html.ts`, JSON-LD escape, blob revocation, `scripts/build/start-standalone.mjs`, `docker-smoke` CI job, `17/17` unit tests) and exact `199`-file workspace inventory; added **§2.6 Commercial Evidence Ladder (`E0`–`E5`), Competitor Matrix, Kill Criteria (`G1`–`G4`), and `$0`-Code Field Validation Kit (`EXP-001`–`EXP-003`)**. Commercial Verdict: **`HOLD`** (Evidence Ceiling: `E1`). Zero code modified. | Yes (`v2.8.0`) |
| **v2.8.1** | `2026-12-14` | `686a8a1+5s` | **CHG-019 (`LSS-001`–`LSS-003` / 5S Polish):** Synced shared `src/hooks/useObjectUrl.ts` (14 tools migrated + deferred download revokes), `npm run verify:fast`, `npm run icons:gen`, `18/18` unit tests, `11/11` `eng:verify` checks (Checks #10–#11 shift-left security & blob-URL guards), `AGENTS.md` Rule 7, and monthly CI sustain cron (`0 6 1 * *`) + `workflow_dispatch`. | Yes (`v2.8.0` diagrams current) |
| **v2.9.0** | `2026-12-14` | `0ff8cff` | **CHG-020 & CHG-021 (Governance Retirement + Destructive PDF Redaction + `/intranet` Brief):** Retired `.eng-os/`, `scripts/governance/`, `config/scale-gates.json`, and `eng:*`/`check:gates` scripts (`6161511`) by Owner authorization for fast-paced product development; upgraded `PdfRedactor.tsx` to true destructive 2.2x pixel-flattened redaction with stripped Info metadata and dual-assertion canary Playwright proof (`SSN-123-45-6789`); added dynamic `/intranet` page with client-side 1-page "Forward to IT" PDF Security Brief (`IntranetActions.tsx`), shell bridges (`Navbar`, `ToolActionBar`), and `7/7` flagship functional E2E tests (`0ff8cff`). | Yes (`v2.8.0` diagrams current) |

---

## 2. Executive Concept: What the Idea Is & Why It Exists

### 2.1 Core Idea (Dual-Pillar Concept)
This workspace embodies **two tightly coupled ideas**:

1. **The Product — QuickTools Vault (`QT-v2`) `[VERIFIED]`** *(Sources: `README.md`, `src/app/(legal)/privacy/page.tsx`, `src/proxy.ts`, `src/config/tools/*`)*
   - A **browser-enforced, zero-external-egress document, media, developer, cryptography, financial, and SEO utility suite** containing **100 client-side micro-tools** across 6 categories.
   - Every file, password, JSON payload, PDF, and calculation is processed strictly inside browser memory (`Canvas`, `SubtleCrypto`, `MediaRecorder`, `pdf-lib`, local `pdfjs-dist` worker) with **0 bytes uploaded** and **no backend database, user accounts, or third-party trackers**.
2. **Standard Fast-Paced Engineering Workflow (`[OWNER DECISION]` — `6161511`)**
   - The earlier `.eng-os/` governance bureaucracy and `config/scale-gates.json` were explicitly retired by Owner authorization in `6161511` to eliminate overhead while retaining all automated engineering quality & security checks (`npm run verify:fast`, `npm test`, `npm run test:egress`, `npm run audit:cve`, `npm run sbom`, and GitHub Actions `verify` + `docker-smoke`).

### 2.2 Problem & Opportunity Addressed
- **Compliance Block on Cloud Utilities `[VERIFIED]`** *(Sources: `README.md`, `src/app/(legal)/privacy/page.tsx`)*: Legal, accounting, HR, healthcare administration, and security-conscious engineering teams are prohibited from uploading confidential PDFs, credentials, JWTs, or financial spreadsheets to ad-supported cloud tool websites.
- **Trust Gap in "Client-Side" Claims `[VERIFIED]`** *(Sources: `src/proxy.ts`, `tests/e2e/zero-egress.spec.ts`, `security/sbom.cyclonedx.json`)*: Many web utilities claim "local processing" while still loading third-party analytics, fonts, comment widgets, or cloud speech APIs. QuickTools Vault turns privacy into a **verifiable, browser-enforced guarantee** via per-request CSP nonces (`connect-src 'self' blob: data:`), automated Playwright HAR proofs, CycloneDX SBOMs, and CVE gates.
- **Institutional Memory & Safe AI Evolution `[VERIFIED]`** *(Sources: `Blueprint_Old.md`, `.eng-os/OPERATING_MODEL.md`)*: Complex multi-tool codebases decay quickly when modified ad-hoc. Pairing immutable baseline blueprints with an executable governance control plane allows humans and AI agents to refactor safely without regressing security invariants.

### 2.3 Strategic Scope & Boundaries
- **Verified Implemented Scope `[VERIFIED]`:**
  - 100 browser-local tools across 6 categories (`src/config/tools/*` + 6 unified lazy-loaded `*Engine.tsx` dispatchers over 100 modular per-tool components).
  - Browser-enforced zero-egress perimeter (`src/proxy.ts`), offline PWA (`public/sw.js`, `src/app/manifest.ts`), local discovery (`CommandPalette`, `WorkflowFinder`, Magic Paste), zero-server sharing (`#qt=` Base64URL state hash, Offline QR, 1200×630 Canvas PNG card), local KPI telemetry (`localStorage`), and legal/compliance pages (`/privacy`, `/terms`, `/licenses`).
  - Turnkey IT Security Packet scripts (`audit:cve`, `sbom`, `test:egress`) + fast local verification (`verify:fast`) + full unit/E2E test suite (`npm test`: 18 unit + 100-tool smoke + 7 flagship functional E2E tests including destructive PDF redaction canary & `/intranet` PDF brief).
- **Explicitly Out of Scope (Current Architecture) `[VERIFIED]`:** Server-side file processing, backend API routes (`src/app/api/` does not exist), user authentication/cloud sync, third-party analytics/CDNs/embeds, and cloud LLM chat calls.
- **Unvalidated Commercial & Future Possibilities `[PROPOSAL / UNVALIDATED]`** *(Source: `README.md` §Commercial Packaging)*:
  - **Free Public Edition:** Ad-free, no-login single-file browser tools *(currently live in code)*.
  - **Team Compliance Edition *(Pending Field Validation — Not Built)*:** Proposed `5–15 seats` at `\$19/seat/mo` (`\$1,140/yr` at 5-seat min) or `\$190/seat/yr` prepaid — self-hosted Docker/intranet deployment or dedicated zero-egress subdomain + IT Security Packet.
  - **Enterprise Air-Gapped License *(Pending Field Validation — Not Built)*:** Proposed `\$3,600/yr` flat for `16–50 seats` — signed offline release artifacts, custom compliance workflows, priority SLA.

### 2.4 End-to-End Customer & Buyer Journeys
1. **Individual Practitioner / Developer Journey `[VERIFIED]`** *(Sources: `src/app/page.tsx`, `src/components/discovery/*`, `src/components/sharing/*`, `public/sw.js`)*:
   - **Discover:** Lands on `/` (paginated 24/batch grid, 6 category filters) or directly on `/tools/[slug]` via search/bookmark. Alternatively uses `Ctrl+K` (`CommandPalette`), `WorkflowFinder` (`<5 ms` local synonym search), or **Magic Paste / Drag-and-Drop** (auto-classifying JWT, JSON, SQL, cURL, PDF, SVG, CSV, etc. and handing off via 5-minute TTL `sessionStorage`).
   - **Execute Locally:** Runs the requested tool strictly in browser memory (lazy-loaded per-slug chunk; 0 bytes uploaded; CSP `connect-src 'self' blob: data:`).
   - **Export / Collaborate:** Downloads local output (PDF, PNG, WEBP, ZIP, CSV, `.qtvault`), copies output, or shares non-sensitive tool parameters via `#qt=` Base64URL hash link, localhost-guarded Offline QR code, or 1200×630 Canvas PNG card.
   - **Retain & Work Offline:** Pins favorites, revisits up to 8 recent tools, tracks local-only usage counts (`localStorage`), and continues working in `Airplane Mode • Active` via Service Worker `v2`.
2. **Compliance-Bound Team / IT Security Evaluator Journey `[VERIFIED evaluation / PROPOSAL procurement]`** *(Sources: `README.md`, `src/app/(legal)/*`, `security/*`)*:
   - **Verify Trust Posture `[VERIFIED]`:** Reviews `/privacy` (0 bytes uploaded, CSP nonce enforcement, local-only speech/PDF worker), `/terms` (disclaimers, password non-recoverability), `/licenses` (73 permissive production dependencies, zero GPL/AGPL), plus the downloadable IT Security Packet (`security/sbom.cyclonedx.json`, `npm run audit:cve` 0 vulnerabilities, `security/zero-egress-report.json` / HAR proof).
   - **Pilot & Adopt `[VERIFIED]`:** Team members use the ad-free, no-login Free Public Edition for daily document/code/crypto workflows.
   - **Commercial Upgrade / Self-Hosting `[PROPOSAL / UNVALIDATED — NOT BUILT]`:** Purchasing Team Compliance or Enterprise Air-Gapped licenses, provisioning a self-hosted Docker/intranet image, obtaining signed offline release artifacts, or contracting an SLA are **not yet implemented** (no checkout, licensing server, Docker packaging, or support portal exists in the workspace).

### 2.5 Product Portfolio, Monetisation & MSP Starting-Point Assessment `[PROPOSAL / UNVALIDATED]`
- **Current Implemented Product (`Free Public Edition`) `[VERIFIED]`:** Complete 100-tool zero-egress web/PWA application with turnkey IT Security Packet generation scripts.
- **Proposed Commercial Offerings (`README.md` §Commercial Packaging) `[PROPOSAL / UNVALIDATED]`:**
  - *Team Compliance Edition:* `5–15 seats` at `\$19/seat/mo` (`\$1,140/yr` min) or `\$190/seat/yr` prepaid — targeting legal, accounting, HR, and healthcare admin teams needing intranet/dedicated-subdomain deployment + IT Security Packet.
  - *Enterprise Air-Gapped License:* `\$3,600/yr` flat (`16–50 seats`) — targeting regulated/defense/air-gapped organizations needing signed offline release bundles, custom compliance workflows, and priority SLA.
- **Target MSP Direction & Remaining Commercial Gaps `[OWNER DECISION]` / `[PROPOSAL / UNVALIDATED]`:**
  1. **Ratified Target MSP Scope `[OWNER DECISION]` / `[VERIFIED Packaging]` (2026-12-14):** **Option (a) — Self-Hosted Docker Intranet Edition (`Team Compliance`)**, bundling all 100 zero-egress tools + the turnkey IT Security Packet (`security/IT_SECURITY_PACKET.md`, CycloneDX SBOM, CVE gate report, Playwright HAR zero-egress proof). Packaging (`Dockerfile`, `.dockerignore`, `docker-compose.yml`, `output: 'standalone'`) and 5 flagship interactive functional E2E tests are now **Verified (`TASK-009` / `CHG-017`)**.
  2. **Master Specification Authority `[OWNER DECISION]` (2026-12-14):** `Blueprint_Current.md` and `.eng-os/OPERATING_MODEL.md` serve as the **sole authoritative master specification** for this workspace; external `ICM–PISDM` or separate master plan documents will not be imported.
  3. **Unvalidated Pricing & Willingness-to-Pay `[PROPOSAL / UNVALIDATED]`:** Ratified test prices in `README.md` (`\$19/seat/mo`, `\$3,600/yr`) remain *Pending Field Validation* with no checkout, billing, or sales funnel built yet.
  4. **Structural Cost Drivers & Distribution Channels:**
     - *Cost Structure (`[VERIFIED]` architecture):* Near-zero marginal compute cost because all 100 tools run strictly in browser memory (no backend file-processing servers or databases). Primary recurring costs are static/edge hosting for the Free Public Edition, ongoing dependency/security maintenance (`audit:cve`, `sbom`, `test:egress`), and future B2B onboarding/SLA support (`[PROPOSAL / UNVALIDATED]`).
     - *Distribution Channels:* Organic search & direct bookmarks to 100 tool URLs plus zero-server `#qt=` / Offline QR / 1200×630 Canvas Card sharing (`[VERIFIED]`); IT Security Packet evaluation → direct B2B/intranet licensing (`[PROPOSAL / UNVALIDATED]`).
     - *Unit Economics (`[GAP / CONTRADICTION]`):* CAC, free-to-paid conversion rate, retention/churn, and B2B support cost are **unmeasured** (Free Public Edition intentionally collects zero server-side telemetry; customer discovery has not yet been run).
  5. **Deferred Commercial Delivery Infrastructure (`TASK-009`):** Self-hosted Dockerfile/Compose packaging, reproducible signed offline build artifacts, license entitlement terms, and procurement workflow remain deferred by Owner directive.

### 2.6 Commercial Evidence Ladder (`E0`–`E5`), Kill Criteria (`G1`–`G4`) & `$0`-Code Validation Kit `[HYPOTHESIS]`
- **Commercial Evidence Ceiling:** **`E1`** *(Verified technical build, SBOM, HAR zero-egress proof, and Docker packaging exist; **0** `E2` behavioral discovery interviews, **0** `E3` inbound pull-test conversions, and **0** `E4` paid B2B pilots recorded)*.
- **Commercial Expansion Verdict:** **`HOLD`** — Do not build billing, auth, or custom enterprise features until `E2`–`E4` field validation passes.
- **Market Wedge Classification:** **`BALANCED`** *(real compliance pain exists in regulated legal/accounting/HR/healthcare teams, but free self-hosted OSS alternatives like IT-Tools/CyberChef and incumbent suites like Adobe Acrobat Pro create pricing-power pressure)*.
- **Falsifiable Kill Criteria (`DRAFT — PENDING OWNER APPROVAL`):**
  - **`G1` (Problem Severity — `EXP-001`):** Run `15` non-leading interviews with IT Security / Legal / Ops leads at 10–100 person regulated firms. **Pass:** `>= 6/15` cite a recent (<90 days) blocked cloud-utility incident or active compliance ban on uploading files. **Kill/Pivot:** `< 4/15` report real friction.
  - **`G2` (Organic Pull — `EXP-003`):** Publish 1 purely educational post sharing the zero-egress CSP + Playwright HAR proof methodology. **Pass:** `>= 15` inbound requests for the Docker Intranet Edition / IT Security Packet within 7 days.
  - **`G3` (Willingness-to-Pay — `EXP-002`):** Offer a manual concierge Team Compliance Intranet deployment (`\$950/yr` prepaid or `\$190/seat/yr`, 5-seat min, including signed offline tar + custom domain setup + IT Security Packet). **Pass:** `>= 3` paid pilots (`E4`) within 30 days.
  - **`G4` (Gross Margin & Support Guardrail):** Manual onboarding + support time stays `<= 4 hrs/team/yr` so effective gross margin stays `>= 80%`.
- **`$0`-Code Validation Kit (Owner-Refined Sequence: `EXP-003` First → Async `EXP-001` → Warm `EXP-002`):**
  - **`EXP-003` (Primary — Educational Inbound Pull-Test on `Show HN` & `r/selfhosted`; skip `r/netsec`):** Publish an open technical teardown (*"Show HN: QuickTools Vault – 100 local web tools with CI-verified zero egress"*, 76 chars) with the public repo/demo openly linked (no DM gate) and an explicit low-friction CTA (`README.md` + post footer → GitHub Issues/email for pre-configured air-gapped `.tar` bundle, compliance review, or concierge setup) so `G2` is directly measurable. Tag every inbound inquiry as **`homelab/personal`** vs. **`work/compliance`** to prevent hobbyist noise from masking B2B signal.
  - **`EXP-001` (Parallel — Async-First Behavioral Discovery):** Open with a single low-friction async question instead of a 10-min call ask (*"Quick question—when sites like Smallpdf are blocked, what does your team actually use for quick PDF merges or redactions?"*), followed by 6 non-leading behavioral questions: (1) last confidential PDF/data workflow, (2) cloud-utility blocks in the past 6 months, (3) required IT security artifacts (SBOM, HAR, SOC2, DPA), (4) desktop PDF/utility license spend, (5) biggest security-review delay, and (6) **urgency check:** *"Has anyone actually opened a ticket or requested budget to fix this, or is it just a minor annoyance?"*
  - **`EXP-002` (Warm Leads Only — Manual Concierge Intranet Pilot):** Deliver Option (a) manually (`docker save` tar + SHA-256 + `docker-compose.yml` + `security/IT_SECURITY_PACKET.md` + 30-min onboarding call) on a direct invoice; lead with a **single default flat intranet site tier (`\$950/yr` flat for up to 25 users / single deployment)** and only offer per-seat (`\$190/seat/yr`) if a buyer's procurement team explicitly requests it.
  - **Control Middle-Zone Rule:** If `EXP-001` passes (`>= 6/15` blocked-tool incidents) while `EXP-003` misses (`< 5` work/compliance inbound requests), classify as a **distribution/messaging mismatch** (wrong channel for Legal/Compliance buyers) rather than a dead problem, and pivot channel before killing.

---

## 3. How the Concept Works (Grounded in Current Workspace Architecture)

### 3.1 Clean Domain-Grouped Workspace Structure (`v2.9.0`) `[VERIFIED]`
```text
micro-tools/
├── AGENTS.md                               # Next.js 16 agent rules
├── Blueprint_Old.md                        # IMMUTABLE historical baseline (commit 9ff314a)
├── Blueprint_Current.md                    # THIS FILE — Canonical living idea & transformation record (v2.9.0)
├── Visual_Blueprint.md                     # Synchronized Mermaid visual architecture & transformation maps
├── README.md                               # Public product, security & Docker overview
├── Dockerfile, .dockerignore, docker-compose.yml # Hardened Node 24 Alpine standalone intranet deployment
├── .github/workflows/ci.yml                # Automated CI & Security Checks (verify + docker-smoke + monthly cron)
├── public/                                 # sw.js, icon-192/512.png, vendor/pdfjs/pdf.worker.min.mjs (4 files)
├── scripts/                                # 4 Node ESM scripts across build/ and security/
│   ├── build/                              # sync-pdfjs-worker.mjs, generate-pwa-icons.mjs, start-standalone.mjs
│   └── security/                           # generate-sbom.mjs
├── security/                               # IT_SECURITY_PACKET.md, sbom.cyclonedx.json (73 comps), zero-egress-report.json, *.har (gitignored)
├── src/
│   ├── proxy.ts                            # Next.js 16 Security Proxy (per-request CSP nonce + headers)
│   ├── app/                                # App Router: /, /intranet, /tools/[slug], /(legal)/{privacy,terms,licenses}, metadata
│   ├── components/intranet/                # IntranetActions.tsx (client-side 1-page IT Security Brief PDF generator)
│   ├── config/                             # 9 files: site-config.ts + tools/{types,index,6 category modules} (100 tools)
│   ├── hooks/useObjectUrl.ts               # Shared auto-revoking blob URL hook & testable lifecycle manager
│   ├── lib/                                # 6 files: analytics/, pdf/, preferences/, security/sanitize-html.ts, sharing/{share-card,url-state}
│   └── components/                         # 124 files
│       ├── discovery/{CommandPalette.tsx, WorkflowFinder.tsx}
│       ├── layout/{Footer.tsx, Navbar.tsx, NetworkStatusPill.tsx}
│       ├── sharing/{OfflineQrModal.tsx, ShareButton.tsx, ShareCardModal.tsx}
│       └── workspace/
│           ├── ToolActionBar.tsx, ToolKpiBar.tsx, ToolWorkspace.tsx
│           └── engines/
│               ├── ToolLoadingFallback.tsx # Shared zero-CLS skeleton for per-tool dynamic imports
│               └── {image-media, pdf-documents, developer-code, crypto-security, financial, text-seo}/
│                   ├── *Engine.tsx         # 6 unified per-slug next/dynamic dispatchers
│                   ├── shared.tsx          # Domain-scoped UI primitives & pure helpers
│                   └── tools/*.tsx         # 100 modular per-tool components -> 128 client JS chunks
└── tests/                                  # 6 files
    ├── unit/                               # ts-loader.mjs, tools-registry.test.ts, lib-helpers.test.ts (18 tests)
    └── e2e/                                # zero-egress.spec.ts, tools-smoke.spec.ts, flagship-functional.spec.ts
```

### 3.2 Core Runtime Mechanisms `[VERIFIED]`
1. **Zero-Egress Security Perimeter (`src/proxy.ts`):** Intercepts page requests, generates a cryptographic Base64 UUID nonce (`x-nonce`), and attaches strict headers (`default-src 'self'`, `script-src 'self' 'nonce-<...>' 'strict-dynamic' 'wasm-unsafe-eval'`, `connect-src 'self' blob: data:`, `object-src 'none'`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`). `/tools/[slug]/page.tsx` runs `force-dynamic` to read `x-nonce` via `await headers()` for its JSON-LD script.
2. **Hardened Local Media, PDF & Audio Controls:**
   - PDF rendering/extraction (`src/lib/pdf/pdf-helpers.ts`) pins `GlobalWorkerOptions.workerSrc = '/vendor/pdfjs/pdf.worker.min.mjs'` (`pdfjs-dist@6.5.438`) and enforces `isEvalSupported: false` (`CVE-2024-4367` defense-in-depth).
   - Tool `#28` separates ISO 32000-2 Acrobat-compatible AES-256 PDF protection (`@pdfsmaller/pdf-encrypt` / `pdf-decrypt`) from local `.qtvault` AES-256-GCM vaults; Terms (`/terms`) explicitly disclose that lost passwords cannot be recovered.
   - Text-to-Speech filters strictly to `localService === true` OS voices; Speech-to-Text requires on-device `processLocally = true` and blocks cloud recognition.
3. **Instant Local Discovery (`src/components/discovery/`, `src/lib/preferences/tool-preferences.ts`):**
   - `CommandPalette.tsx` (`Ctrl+K`/`Cmd+K`) prioritizes pinned/recent tools; `WorkflowFinder.tsx` runs an in-memory `<5 ms` synonym/token index (no LLM); Magic Paste & Drag-and-Drop classifies pasted text (JWT, JSON, SQL, cURL, Cron, URL, YAML, etc.) or dropped files (PDF, SVG, WEBP, images, CSV) and hands payloads via 5-minute TTL `sessionStorage`.
4. **Zero-Server Workflow Sharing (`src/lib/sharing/`, `src/components/sharing/`):**
   - `#qt=` Base64URL URL hashes (12 KB cap, excluding passwords/files/readOnly inputs) support declarative `v2` per-tool `ToolStateAdapter` serialization/hydration (`registerToolStateAdapter`) alongside backward-compatible `v1` semantic-key DOM fallback with zero React internal `_valueTracker` coupling; `OfflineQrModal.tsx` generates localhost-guarded QR codes (`<=1,800` chars); `ShareCardModal.tsx` renders 1200×630 PNG result cards locally on Canvas.
5. **Offline PWA & Local Telemetry (`public/sw.js`, `src/lib/analytics/tool-analytics.ts`):**
   - Service Worker (`quicktools-vault-offline-v2`) precaches core routes + local PDF worker with hash-safe navigation caching; `NetworkStatusPill.tsx` shows live `Airplane Mode • Active` status; `ToolKpiBar.tsx` displays per-tool local `views/uses/clicks/shares`.
6. **Two-Tier Dynamic Code Splitting (`src/components/workspace/ToolWorkspace.tsx`, `engines/*/*Engine.tsx`):** `ToolWorkspace.tsx` lazy-loads one of 6 domain dispatchers (`ssr: false`), and each dispatcher lazy-loads only the single requested tool module via inline `next/dynamic(..., { ssr: false, loading: () => <ToolLoadingFallback /> })`, producing `128` isolated client JS chunks so heavy libraries (`pdf-lib`, `jszip`, `bcryptjs`, `marked`, `js-yaml`) are downloaded only on routes that use them.
7. **Permissive Legal & Compliance Posture (`src/app/(legal)/*`, `security/sbom.cyclonedx.json`):**
   - 73 production components under permissive MIT / Apache-2.0 / BSD-3-Clause / ISC licenses (zero GPL/AGPL copyleft dependencies); explicit no-warranty, financial-estimate, and redaction/encryption disclaimers on `/terms`.

---

## 4. Component Transformation Matrix (Baseline `9ff314a` vs. Current `v2.5.0`)

| Component / Area | Baseline (`Blueprint_Old.md`) | Current State (`v2.5.0`) | Action Taken | Change ID |
| :--- | :--- | :--- | :--- | :---: |
| **Institutional Blueprints** | Not present | `Blueprint_Old.md` (immutable), `Blueprint_Current.md` (canonical idea + living record), `Visual_Blueprint.md` | **Newly Introduced & Developed** | `CHG-000`, `CHG-005` |
| **Governance Charter (`AGENTS.md`)** | Next.js auto-generated notice only | Preserved Next.js block + `L1`–`L5` Governance Charter | **Enhanced** | `CHG-001` |
| **AI Engineering Control Plane** | Not present | `.eng-os/*` registries/state/audit log + `scripts/governance/eng-os.mjs` CLI | **Newly Introduced** | `CHG-001`, `CHG-002` |
| **Package Scripts (`package.json`)** | Dev/build/audit/SBOM/egress scripts | Added `eng:*`, `test`, `test:unit`, `test:e2e`; updated paths (0 new deps) | **Enhanced** | `CHG-001`, `CHG-002`, `CHG-004` |
| **Security Proxy (`src/proxy.ts`)** | Per-request CSP nonce + headers | Unchanged | **Retained** | Baseline (`9ff314a`) |
| **App Routes (`src/app/*`)** | Flat `/privacy`, `/terms`, `/licenses` | Grouped into `src/app/(legal)/` (exact URLs preserved) | **Restructured** | `CHG-002` |
| **Tool Registry (`src/config/tools/*`)** | Single file `src/config/tools.ts` | 6 per-category modules + `types.ts` + barrel `index.ts` (exact 100 tools) | **Split / Modularized** | `CHG-003` |
| **Lib Utilities (`src/lib/*`)** | Flat camelCase + `pdfHelpers.ts` in UI | Domain folders `analytics/`, `pdf/`, `preferences/`, `sharing/` (kebab-case) | **Restructured / Renamed** | `CHG-002` |
| **UI Shell & Discovery (`src/components/*`)** | Flat mix; `AgenticChat.tsx` | Grouped into `discovery/`, `layout/`, `sharing/`, `workspace/`; renamed `WorkflowFinder.tsx` | **Restructured / Renamed** | `CHG-002` |
| **Tool Engines (`src/components/workspace/engines/*`)** | 9 flat `*Tools*.tsx` files | **6/6 categories (`100/100` tools) decomposed into `shared.tsx` + `tools/*` + 6 unified `*Engine.tsx` dispatchers with per-slug `next/dynamic` lazy loading (`ToolLoadingFallback.tsx`, 128 client JS chunks)** | **Fully Modular & Per-Tool Code-Split** | `CHG-002`, `CHG-006`–`CHG-011` |
| **Public Assets (`public/`)** | Included 5 unused starter SVGs | 5 unused starter SVGs removed; `sw.js`, icons, local PDF worker retained | **Cleaned** | `CHG-002` |
| **Scripts & Tests (`scripts/`, `tests/`)** | Flat scripts; only `zero-egress.spec.ts` | `scripts/{build,governance,security}/`; `tests/unit/*` (14 tests) + `tests/e2e/{zero-egress,tools-smoke}.spec.ts` | **Restructured & Expanded** | `CHG-002`, `CHG-004` |
| **CI/CD Automation (`.github/workflows/ci.yml`)** | Not present | Automated GitHub Actions workflow (`13` steps: `eng:verify`, `tsc`, `lint`, `audit:cve`, `prebuild`, `build`, `test:unit`, `test:e2e`, `test:egress`) | **Newly Introduced** | `CHG-014` |

---

## 5. Change Ledger & Technology Delta

| Change ID | Date | Type | Target Component(s) | Description & Evidence | Baseline Traceability |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`CHG-000`** | `2026-12-13` | `Added` | `Blueprint_Old.md`, `Blueprint_Current.md`, `Visual_Blueprint.md` | Established immutable baseline, living blueprint, and visual map prior to transformation. | Captures commit `9ff314a` |
| **`CHG-001`** | `2026-12-13` | `Added / Enhanced` | `AGENTS.md`, `.eng-os/*`, `scripts/governance/eng-os.mjs`, `package.json` | Implemented AI Engineering OS Foundation (`L1`–`L5` governance, knowledge index, 8-agent matrix, backlog, state/audit stores, zero-dep Control Plane CLI). | Extends `AGENTS.md` baseline |
| **`CHG-002`** | `2026-12-13` | `Restructured / Removed` | `src/`, `scripts/`, `tests/`, `public/`, `package.json`, `config/scale-gates.json` | Reorganized workspace into domain folders with consistent naming; relocated `pdf-helpers.ts` to `src/lib/pdf/`; renamed `AgenticChat.tsx` → `WorkflowFinder.tsx`; removed 5 unused starter SVGs. | Restructures flat baseline layout |
| **`CHG-003`** | `2026-12-14` | `Refactored / Governance` | `src/config/tools/*`, `scripts/governance/*`, `tests/e2e/zero-egress.spec.ts`, `.eng-os/*` | Split tool registry into 6 per-category modules + `types.ts` + barrel `index.ts`. Recorded Owner decision declining `APR-001` / deferring `TASK-002` (`.env.local` untouched). | Completes Gate 1 config-split requirement |
| **`CHG-004`** | `2026-12-14` | `Added` | `tests/unit/*`, `tests/e2e/tools-smoke.spec.ts`, `package.json`, `.eng-os/*` | Added zero-dependency Node 24 native unit tests (`14/14` pass) and Playwright 100-tool E2E smoke test (`100/100` routes pass); wired `npm test`, `test:unit`, `test:e2e`. | Resolves baseline test coverage gap |
| **`CHG-005`** | `2026-12-14` | `Synthesized` | `Blueprint_Current.md` | Synthesized all workspace artifacts into this single canonical, epistemically labeled idea & transformation document; reconciled stale sections and logged workspace contradictions. | Consolidates `v1.0.0`–`v1.4.0` |
| **`CHG-006`** | `2026-12-14` | `Synced / Refactored` | `README.md`, `src/components/workspace/engines/financial/*`, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Synced `README.md` paths to `CHG-002`/`CHG-003` layout (clearing drift) and decomposed `FinancialEngine.tsx` into `shared.tsx` + 15 per-tool files under `financial/tools/` + 42-line dispatcher (`TASK-004` Category 1/6). Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Begins `TASK-004` modular decomposition safely under `TASK-003` net |
| **`CHG-007`** | `2026-12-14` | `Refactored` | `src/components/workspace/engines/crypto-security/*`, `src/components/workspace/engines/text-seo/*`, `README.md`, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Decomposed `CryptoSecurityEngine.tsx` (10 tools + `shared.tsx` + 31-line dispatcher) and `TextSeoEngine.tsx` (15 tools + `shared.tsx` + 42-line dispatcher), preserving all crypto primitives, RFC 1321 MD5, and local-only TTS/STT zero-egress guards (`TASK-004` Categories 2/6 & 3/6). Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Advances `TASK-004` to 3/6 categories (40/100 tools) |
| **`CHG-008`** | `2026-12-14` | `Refactored / Consolidated` | `src/components/workspace/engines/pdf-documents/*`, `src/components/workspace/ToolWorkspace.tsx`, `README.md`, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Decomposed `PdfDocumentsEngineA/B.tsx` (2,328 LOC) into `shared.tsx` + 15 per-tool modules under `pdf-documents/tools/` + unified 42-line `PdfDocumentsEngine.tsx` dispatcher, preserving `pdf-helpers.ts`, `isEvalSupported: false`, local PDF worker, and Acrobat AES-256 / `.qtvault` logic (`TASK-004` Category 4/6). Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Advances `TASK-004` to 4/6 categories (55/100 tools) |
| **`CHG-009`** | `2026-12-14` | `Refactored / Consolidated` | `src/components/workspace/engines/developer-code/*`, `src/components/workspace/ToolWorkspace.tsx`, `README.md`, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Decomposed `DevCodeEngineA/B.tsx` (2,075 LOC) into `shared.tsx` + 25 per-tool modules under `developer-code/tools/` + unified 61-line `DevCodeEngine.tsx` dispatcher, removing legacy A/B files and updating `ToolWorkspace.tsx` (`TASK-004` Category 5/6). Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Advances `TASK-004` to 5/6 categories (80/100 tools) |
| **`CHG-010`** | `2026-12-14` | `Refactored / Consolidated` | `src/components/workspace/engines/image-media/*`, `src/components/workspace/ToolWorkspace.tsx`, `README.md`, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Decomposed `ImageMediaEngineA/B.tsx` (2,394 LOC) into `shared.tsx` + 20 per-tool modules under `image-media/tools/` + unified 51-line `ImageMediaEngine.tsx` dispatcher, removing legacy A/B files and updating `ToolWorkspace.tsx` (`TASK-004` Category 6/6). Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test`, and `eng:verify`. | Completes `TASK-004` (6/6 categories, 100/100 tools modular) |
| **`CHG-011`** | `2026-12-14` | `Enhanced / Performance` | `src/components/workspace/engines/ToolLoadingFallback.tsx`, all 6 `*Engine.tsx` dispatchers, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Converted all 6 unified domain dispatchers to per-slug `next/dynamic(..., { ssr: false, loading: () => <ToolLoadingFallback /> })` (`TASK-012`), producing 128 separate client JS chunks so each `/tools/[slug]` route loads only its requested tool module. Verified via `tsc`, `lint`, `prebuild`, `build`, `npm test` (14 unit + 100 E2E routes), and `eng:verify`. | Adds true per-tool lazy loading on top of `v2.0.0` modular architecture |
| **`CHG-012`** | `2026-12-14` | `Synthesized / Audited` | `Blueprint_Current.md` | Full workspace-wide audit (`189` non-generated files): reconciled stale `v1.5.0` headers, directory counts, and QA evidence metrics; added `ADR-006` and `ADR-007`; logged newly identified doc-vs-code drift in `KNW-014`, `Visual_Blueprint.md` §1/§3, and `README.md`. | Keeps canonical blueprint 100% synchronized with post-`CHG-011` codebase |
| **`CHG-013`** | `2026-12-14` | `Audited / Synced (Docs Only)` | `Blueprint_Current.md`, `Visual_Blueprint.md`, `README.md`, `.eng-os/OPERATING_MODEL.md`, `.eng-os/knowledge-index.json`, `.eng-os/state.json`, `.eng-os/audit-log.jsonl` | Completed 10-point Idea Completeness & Documentation Audit (zero code edits): added §2.4 Customer/Buyer Journeys and §2.5 Product/Monetisation/MSP Assessment; cleared drift in `Visual_Blueprint.md` §1/§3, `OPERATING_MODEL.md`, `KNW-014`, and `README.md`. | Prepares coherent product & business blueprint for Owner review |
| **`CHG-014`** | `2026-12-14` | `Added / Verified` | `.github/workflows/ci.yml`, `security/zero-egress-report.json`, `security/sbom.cyclonedx.json`, `Blueprint_Current.md`, `.eng-os/*` | Recorded Owner decisions (sole master spec; Option (a) Self-Hosted Docker Intranet Edition as target MSP, `TASK-009` deferred); refreshed HAR zero-egress proof (`101` routes, `0` external reqs, `0` missing CSP, `0` page errors) + SBOM (`73` comps) + CVE gate (`0` vulns); implemented GitHub Actions CI pipeline (`.github/workflows/ci.yml`, `TASK-006` Verified). | Closes `TASK-006` & clears HAR timestamp drift in §8.2 |
| **`CHG-015`** | `2026-12-14` | `Audited / Synced (Docs Only)` | `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/OPERATING_MODEL.md`, `.eng-os/state.json`, `.eng-os/audit-log.jsonl` | Universal 10-Point Idea Completeness & Documentation Audit: expanded §2.5 with cost drivers, distribution channels, and honest unit-economics gaps; synced `190`-file tree, `.github/workflows/ci.yml` matrix row, `Visual_Blueprint.md` (`v2.5.0`), and `OPERATING_MODEL.md` (`v1.2.0`). Zero code modified. | Establishes internally consistent v2.5.0 blueprint for Owner review |
| **`CHG-016`** | `2026-12-14` | `Refactored / Verified` | `src/lib/sharing/url-state.ts`, `src/components/workspace/ToolWorkspace.tsx`, `tests/unit/lib-helpers.test.ts`, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Removed React `_valueTracker` hack; implemented declarative `v2` `ToolStateAdapter` registry + standards-compliant `v1` semantic-key fallback (`TASK-005` Verified); added unit tests (`16/16` pass). Closed Phase 4 at 100%; un-deferred `TASK-009` as Approved primary Phase 5 deliverable and marked `TASK-007` Deferred. | Closes Phase 4 (`TASK-005`) and queues Phase 5 (`TASK-009`) |
| **`CHG-017`** | `2026-12-14` | `Added / Verified` | `next.config.ts`, `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `security/IT_SECURITY_PACKET.md`, `tests/e2e/flagship-functional.spec.ts`, `package.json`, `README.md`, `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/*` | Delivered Self-Hosted Docker Intranet Edition (`output: 'standalone'`, multi-stage Node 24 Alpine non-root `Dockerfile`, `docker-compose.yml`), buyer-ready `security/IT_SECURITY_PACKET.md`, and 5-tool interactive functional E2E suite (`AES-256`, `JSON`, `Compound Interest`, `SVG`, `TXT/CSV→PDF`) (`TASK-009` Verified). | Delivers Phase 5 MSP Option (a) & flagship functional verification |
| **`CHG-018`** | `2026-12-14` | `Hardened / Audited` | `Blueprint_Current.md`, `Visual_Blueprint.md`, `.eng-os/{state.json,audit-log.jsonl}` *(docs-only sync of `v2.7.1` commit `ca7b744`)* | Synced `v2.7.1` security hardening (`src/lib/security/sanitize-html.ts`, JSON-LD escape, blob revocation, `scripts/build/start-standalone.mjs`, `docker-smoke` CI job, `17/17` unit tests) and exact `199`-file inventory; added §2.6 Commercial Evidence Ladder (`E1` Ceiling, `HOLD` verdict), Kill Criteria (`G1`–`G4`), and `$0`-Code Validation Kit (`EXP-001`–`EXP-003`). | Closes post-`v2.7.1` doc drift and gates commercial spend behind `E2`–`E4` proof |

### Technology & Dependency Stability `[VERIFIED]`
- **Production Dependencies:** Zero additions, removals, or upgrades since baseline `9ff314a` (`73` CycloneDX SBOM components, `0` High/Critical CVEs).
- **Dev/Test Harness:** Zero new npm packages added; unit tests run natively on Node `24.16.0` (`node:test` + `module.registerHooks`).

---

## 6. Implementation Progress & Task Status

| Workstream / Task | Status | Verification Evidence | Notes |
| :--- | :---: | :--- | :--- |
| **`TASK-000` — Baseline & Visual Blueprints** | **Verified** | `Blueprint_Old.md`, `Blueprint_Current.md`, `Visual_Blueprint.md` | Immutable baseline preserved |
| **`TASK-001` — AI Engineering OS & Control Plane CLI** | **Verified** | `npm run eng:verify` (9/9 PASS), `tsc`, `eslint`, `check:gates`, `audit:cve` | Zero new dependencies |
| **`TASK-010` — Domain Workspace Restructuring** | **Verified** | `tsc`, `eslint`, `prebuild`, `next build` (all routes PASS) | 5 unused starter SVGs removed |
| **`TASK-011` — Per-Category Tool Config Split** | **Verified** | `tsc`, `eslint`, `prebuild` (100 tools), `next build`, `eng:verify` | Gate 1 config-split prerequisite met |
| **`TASK-003` — Automated Unit & 100-Tool E2E Smoke Suite** | **Verified** | `npm test`: `14/14` unit tests (`217 ms`) + `100/100` routes E2E smoke (`1.5m`) | Regression net active; unblocks `TASK-004` |
| **`TASK-002` — `.env.local` Legacy Key Purge (`APR-001`)** | **Deferred** | `[OWNER DECISION]` 2026-12-14 (`audit-log.jsonl`) | `.env.local` explicitly left untouched |
| **`TASK-004` — Decompose Monolithic `*Engine.tsx` Files** | **Verified (6/6)** | All 6/6 categories (`image-media` 20, `pdf-documents` 15, `developer-code` 25, `crypto-security` 10, `financial` 15, `text-seo` 15 — `100/100` tools) decomposed into `shared.tsx` + per-tool modules + 6 unified dispatchers; `tsc`, `lint`, `prebuild`, `build`, `npm test`, `eng:verify` PASS | Completed in `CHG-006`–`CHG-010` |
| **`TASK-012` — Per-Tool Dynamic Code Splitting (6 Dispatchers)** | **Verified** | All 6 dispatchers use per-slug `next/dynamic` (`ssr: false`) + `ToolLoadingFallback.tsx`; Turbopack emits `128` client JS chunks; `tsc`, `lint`, `prebuild`, `build`, `npm test` (`14` unit + `100` E2E), `eng:verify` PASS | Completed in `CHG-011` |
| **`TASK-005` — Declarative `#qt=` State Adapters** | **Verified** | Zero `_valueTracker` in `url-state.ts`; `v2` `ToolStateAdapter` registry + `v1` semantic-key fallback; `16/16` unit tests + `100/100` E2E smoke + `tsc`/`lint`/`build` PASS | Completed in `CHG-016` (closes Phase 4 at 100%) |
| **`TASK-006` — Automated CI Verification Workflow** | **Verified** | `.github/workflows/ci.yml` validated via `js-yaml` (`13` steps: `eng:verify`, `tsc`, `lint`, `audit:cve`, `prebuild`, `build`, `test:unit`, `test:e2e`, `test:egress`); all underlying commands verified locally | Completed in `CHG-014` |
| **`TASK-009` — Self-Hosted Docker Intranet Edition (MSP Option (a)) + Flagship E2E** | **Verified** | `next.config.ts` (`output: 'standalone'`, `.next/standalone/server.js` verified), `Dockerfile` + `docker-compose.yml` validated, `security/IT_SECURITY_PACKET.md`, `tests/e2e/flagship-functional.spec.ts` (`5/5` pass) + `100/100` smoke + `16/16` unit PASS *(Docker CLI not installed on local Windows host)* | Completed in `CHG-017` |
| **`TASK-008` — Multi-Tool Pipelines & `.qtvault` Backup** | **Proposed** | Not started | Cross-tool chaining + encrypted local export |
| **`TASK-007` — Service Worker 150-Page LRU Cap** | **Deferred** | `[OWNER DECISION]` 2026-12-14 | Deferred per Owner Phase 5 sequencing |

---

## 7. Architecture Decision Log (ADR)

| ADR ID | Date | Decision | Rationale & Trade-offs | Supersedes |
| :--- | :--- | :--- | :--- | :--- |
| **ADR-001** | `2026-12-13` | Keep `Blueprint_Old.md`, `Blueprint_Current.md`, and `Visual_Blueprint.md` at repository root | Maximizes discoverability and Git traceability while separating immutable baseline from living state. | None |
| **ADR-002** | `2026-12-13` | Build AI Engineering Control Plane as zero-dependency Node ESM CLI + `.eng-os/` JSON/JSONL stores | Preserves zero-external-egress invariant, keeps SBOM at 73 components with 0 CVEs, and avoids unnecessary infrastructure. | Extends `AGENTS.md` |
| **ADR-003** | `2026-12-13` | Adopt domain-grouped directory layout & consistent naming (`kebab-case` dirs/libs/scripts, `PascalCase` components, `(legal)` route group) | Eliminates flat clutter, replaces misleading `AgenticChat` name with `WorkflowFinder`, relocates `pdf-helpers.ts` to `src/lib/pdf/`, preserves all public URLs and `src/proxy.ts`. | Flat baseline layout (`Blueprint_Old.md`) |
| **ADR-004** | `2026-12-14` | Split tool registry into 6 per-category modules under `src/config/tools/` with barrel `index.ts` | Aligns catalog 1:1 with the 6 engine domains and satisfies the Gate 1 config-split prerequisite cleanly. | Single-file `src/config/tools.ts` |
| **ADR-005** | `2026-12-14` | Use Node 24 native `node:test` + `module.registerHooks` loader alongside Playwright for E2E smoke | Zero new npm packages, `<1s` unit execution, full 100-route browser verification via existing Playwright install. | None |
| **ADR-006** | `2026-12-14` | Decompose 9 monolithic engine files into 6 unified domain dispatchers (`*Engine.tsx`) + `shared.tsx` + 100 per-tool modules (`tools/*.tsx`) | Eliminates 1,000–1,360 LOC god-components, removes `A`/`B` ID-split coupling in `ToolWorkspace.tsx`, and isolates tool state cleanly (`TASK-004`). | 9 monolithic `*Tools*.tsx` engines (`DD-02`) |
| **ADR-007** | `2026-12-14` | Use per-slug `next/dynamic(..., { ssr: false, loading: () => <ToolLoadingFallback /> })` with inline option literals inside all 6 dispatchers | Satisfies Next.js 16 Turbopack static analysis (`invalid-dynamic-options-type`), matches `ToolWorkspace` skeleton geometry for zero CLS, and splits the bundle into `128` client JS chunks (`TASK-012`). | Static category-wide imports in `*Engine.tsx` |
| **ADR-008** | `2026-12-14` | Replace React internal `_valueTracker` coupling with declarative `v2` `ToolStateAdapter` registry + standards-compliant `v1` semantic-key DOM fallback in `url-state.ts` | Eliminates private React internals, supports typed key-value state sharing for modular tools, and preserves 100% backward compatibility with existing `v1` `#qt=` links (`TASK-005`). | `_valueTracker` hack (`DD-03`) |

---

## 8. Contradictions, Open Questions, Gaps & Known Limitations `[GAP / CONTRADICTION]`

### 8.1 Resolved Since Baseline (`9ff314a`) `[VERIFIED]`
- **Resolved:** Missing governance/permission model (`CHG-001`), flat inconsistent folder/file naming (`CHG-002`), unused Create Next App starter SVGs (`CHG-002`), single-file tool registry (`CHG-003`), absence of automated unit & 100-route smoke tests (`CHG-004`), `README.md` file-path drift (`CHG-006`, `CHG-013`), all 9 monolithic engine files decomposed into 100 modular per-tool components under 6 unified domain dispatchers (`CHG-006`–`CHG-010`, `TASK-004` Verified), per-tool `next/dynamic` code splitting (`CHG-011`, `TASK-012` Verified), documentation drift in `KNW-014`, `OPERATING_MODEL.md`, and `Visual_Blueprint.md` §1/§3 (`CHG-013`), CI automation & HAR proof refresh (`CHG-014`, `TASK-006` Verified), and React internal `_valueTracker` coupling in `url-state.ts` (`CHG-016`, `TASK-005` Verified).

### 8.2 Active Contradictions & Doc-vs-Code Drift Discovered in Workspace Audit
- **None Active (`CHG-014`):** `security/zero-egress-report.json` (`2026-12-14`) and `security/sbom.cyclonedx.json` (`2026-12-14`) are fully refreshed to match `v2.4.0`, and Owner confirmed `Blueprint_Current.md` + `.eng-os/OPERATING_MODEL.md` as the sole master specification.

### 8.3 Outstanding Technical Debt & Unanswered Questions
1. **Docker Container Runtime Smoke on Docker-Enabled Host:** `Dockerfile`, `.dockerignore`, `docker-compose.yml`, and `.next/standalone/server.js` are verified locally, but Docker CLI is not installed on this Windows host; run `docker compose up -d --build` on a Docker-enabled host or CI runner to validate live container HTTP 200 startup.
2. **Unbounded Service Worker Cache (`TASK-007` — Deferred `[OWNER DECISION]`):** `public/sw.js` lacks the Gate 2 150-page LRU eviction limit; deferred by Owner until needed.
3. **Browser Parity Uncertainty:** On-device `SpeechRecognition` (`processLocally = true`) and `MediaRecorder` codec support vary across Chromium, Firefox, and Safari; Playwright currently verifies Chromium only.
4. **Legacy `.env.local` Keys (`TASK-002` — Deferred `[OWNER DECISION]`):** 12 unused legacy env keys remain in `.env.local` by explicit owner choice; `.env.local` remains gitignored.
5. **Commercial Pricing Validation (`[PROPOSAL / UNVALIDATED]`):** Team Compliance / Enterprise pricing hypotheses remain pending field validation.

---

## 9. Testing, QA Results & Verification Evidence `[VERIFIED]`

| Check / Audit | Command | Last Verified | Result | Evidence Artifact |
| :--- | :--- | :--- | :---: | :--- |
| **Unit Tests (Registry + `src/lib/*` + `src/hooks/*`)** | `npm run test:unit` | `2026-12-14` | **PASS** (`18/18` tests, `7` suites, `260 ms`, incl. OWASP XSS & `useObjectUrl`) | `tests/unit/*.test.ts` |
| **100-Tool E2E Smoke & 5-Tool Flagship Functional E2E** | `npm run test:e2e` | `2026-12-14` | **PASS** (`6/6` Playwright specs against `.next/standalone/server.js`: `100/100` smoke + `5/5` functional in `1.3m`) | `tests/e2e/{tools-smoke,flagship-functional}.spec.ts` |
| **TypeScript Strict Check** | `npx tsc --noEmit` | `2026-12-14` | **PASS** (exit `0`) | `.eng-os/audit-log.jsonl` |
| **ESLint Check** | `npm run lint` | `2026-12-14` | **PASS** (exit `0`) | `.eng-os/audit-log.jsonl` |
| **Prebuild (PDF Worker + Scale Gates)** | `npm run prebuild` | `2026-12-14` | **PASS** (`100` tools across `src/config/tools/*.ts`) | `config/scale-gates.json` |
| **Production Build (Turbopack Standalone)** | `npm run build` | `2026-12-14` | **PASS** (`.next/standalone/server.js` + `128` client JS chunks; `9/9` static routes + `/tools/[slug]` + `ƒ Proxy`) | `.eng-os/audit-log.jsonl` |
| **Control Plane Governance & Shift-Left Audit** | `npm run eng:verify` | `2026-12-14` | **PASS** (`11/11` checks, incl. static security & blob-URL lifecycle guards) | `.eng-os/reports/latest-report.md` |
| **Production CVE Gate** | `npm run audit:cve` | `2026-12-14` | **PASS** (`0` High/Critical prod vulnerabilities) | `.eng-os/audit-log.jsonl` |
| **Playwright Full HAR Audit** | `npm run test:egress` | `2026-12-14` | **PASS** (`101` routes, `0` external reqs, `0` missing CSP, `0` page errors) | `security/zero-egress-report.json` |
| **CycloneDX Production SBOM** | `npm run sbom` | `2026-12-14` | **Generated** (`73` prod components, permissive licenses) | `security/sbom.cyclonedx.json` |

---

## 10. What Needs to Happen Next (Prioritized Roadmap)

1. **Field Validation & Live Container Verification:** Validate `docker compose up -d --build` on a Docker-enabled host/CI runner and begin field validation of **Option (a): Self-Hosted Docker Intranet Edition** using `security/IT_SECURITY_PACKET.md`.
2. **Future Enhancements (`TASK-008`):** Explore in-memory multi-tool pipelines (e.g., PDF Merge → Redact → AES-256 Protect) and encrypted `.qtvault` backup/restore for `localStorage`.
3. **Deferred by Owner (`TASK-007` & `TASK-002`):** Service Worker 150-page LRU eviction (`TASK-007`) and `.env.local` cleanup (`TASK-002`) remain deferred per Owner directives.

---

## 11. Periodic Consistency Check Protocol

Before closing any future milestone:
- [ ] Confirm `Blueprint_Old.md` was **never** modified or overwritten.
- [ ] Update `Blueprint_Current.md`, `Visual_Blueprint.md`, and `.eng-os/{backlog,state,knowledge-index}.json` + `audit-log.jsonl`.
- [ ] Run `npx tsc --noEmit`, `npm run lint`, `npm run prebuild`, `npm run build`, `npm test`, `npm run audit:cve`, and `npm run eng:verify` (plus `npm run test:egress` before any release).
