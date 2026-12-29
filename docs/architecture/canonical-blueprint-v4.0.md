# QuickTools Vault — "YouTube for Micro-Tools"
## CANONICAL BLUEPRINT `v4.0` (Authoritative Product, Architecture & Execution Hub)

> **Version:** `v4.0` | **Date:** `2026-12-14` | **Inspected Repo Baseline:** `810ed2a` (`main`)  
> **Commercial Evidence Ceiling:** `E1` *(Technical Core `TESTED`; Market Validation `EXP-001`–`EXP-003` `NOT STARTED`)*  
> **Navigation:** [Documentation_Index.md](../index.md) | **Audit:** [Audit_Scorecard.md](../qa/audit-scorecard.md) | **QA:** [Independent_QA_Report.md](../qa/independent-qa-report.md)

### Mandatory Epistemic Classification Legend
- **`[VERIFIED — INSPECTED]`** — Directly inspected in `c:\Users\admin\Desktop\micro-tools` (`810ed2a`) or executed locally in Wave 3.
- **`[VERIFIED — CHAT REPORTED]`** — Carried over from prior chat/PDF lineage (`v1.0–v3.0`) and reconciled against the repo.
- **`[OWNER DECISION]`** — Explicitly ratified by the Project Owner (`DEC-01`, `DEC-05`, `DEC-06`, `DEC-07`, `DEC-08`).
- **`[DELEGATED DECISION — UNVALIDATED]`** — Reversible architectural/commercial working decision (`DEC-02`–`DEC-04`, `DEC-09`).
- **`[PROPOSAL / UNVALIDATED]`** — Unbuilt Phase 2+ feature, pricing hypothesis, or market assumption.
- **`[GAP / CONTRADICTION]`** — Missing evidence, code/doc discrepancy, or open technical/commercial risk.

---

## Chapter 1 — Document Control, Version Lineage & Executive Summary *(Topics 1–2)*

| Version | Date | Origin | Summary of Evolution | Verification State |
| :--- | :--- | :--- | :--- | :--- |
| `v1.0` | `2026-12-14` | Root PDF (`7 pp.`) | Initial synthesis of QuickTools Vault (100 tools, Docker Intranet) + "YouTube for Micro-Tools" thesis. | `[VERIFIED — CHAT REPORTED]` |
| `v2.0` | `2026-12-14` | Root PDF (`8 pp.`) | Added persona journeys, `PdfRedactor.tsx` non-destructive defect & Canvas flattening criteria. | `[VERIFIED — CHAT REPORTED]` |
| `v3.0` | `2026-12-14` | Root PDF (`9 pp.`) | Proposed Two-Ring Architecture (`DEC-02`), Verified Utility Registry (`DEC-06`), Threat Model, Track A/B split. | `[VERIFIED — CHAT REPORTED]` |
| **`v4.0`** | **`2026-12-14`** | **`docs/` (`810ed2a`)** | **Full local workspace audit + live-sourced competitor/standards research + Owner ratification (`DEC-06`–`DEC-08`) + reconciled `0ff8cff` fixes (destructive PDF redaction & `/intranet` brief) + Wave 3 local test execution & fresh-context QA.** | **`DOCUMENTED` / `TESTED` *(Ring 1)* / `E1` *(Commercial)*** |

**Executive Summary:** QuickTools Vault is a **100% browser-local, zero-external-egress utility suite** (`100` modular tools across 6 categories, `[VERIFIED — INSPECTED]` at `810ed2a`) packaged as a hardened, air-gap-ready Node 24 Docker Intranet container with a CI-reproducible IT Security Packet. Under ratified **`DEC-06` (`[OWNER DECISION]`)**, its long-term platform evolution is reframed from a consumer ad-funded YouTube analog into a **Verified Utility Registry backed by B2B Intranet Distribution**, preserving **Ring 1 (Core Vault)** as strictly first-party while isolating future third-party creator utilities inside **Ring 2**.

---

## Chapter 2 — Product Vision, Mission, Core Thesis & Problem Definition *(Topics 3–6, 13)*

- **Mission & Core Thesis `[OWNER DECISION]` (`DEC-06`):** Eliminate shadow-IT file uploads to ad-supported cloud utility sites (Smallpdf, iLovePDF, online JSON/JWT decoders) by giving regulated organizations a **single, zero-egress, browser-local utility vault** today (Phase 1) and a **Verified Utility Registry** for governed community micro-tools tomorrow (Phase 2).
- **What Transfers from "YouTube" vs. What Does Not:**
  - *Transfers:* Instant frictionless execution, searchable catalog & categories, creator attribution, versioned publishing, and community curation (`Ring 2`).
  - *Does NOT Transfer:* Ad-network monetization (violates zero-egress privacy), unreviewed open publishing into enterprise environments, or algorithmic engagement loops.
- **Core Product Principles:** (1) Browser-enforced zero external egress (`0` bytes uploaded); (2) Proof over promises (HAR audits, CycloneDX SBOM, destructive redaction canaries); (3) Hard Ring 1 / Ring 2 trust separation; (4) Evidence-gated expansion (`E2`–`E4` before Phase 2 code).

---

## Chapter 3 — Market Opportunity, Target Customers, Personas & Competitive Positioning *(Topics 7–12)*

*Full live-sourced competitor matrix & procurement evidence:* **[Competitor_Market_Research.md](../planning/competitor-market-research.md)** *(accessed `2026-12-14`)*.

- **Beachhead ICP (Phase 1 — Track A):** **20–150 person Law Firms, CPA/Accounting Practices, and Healthcare/Compliance Groups** facing acute Adobe Acrobat Pro license overhang (**\$23.99–\$27.99/user/mo** = **\$5,760–\$16,794/yr** for 20–50 seats) and strict bans on Smallpdf/iLovePDF cloud uploads, without internal platform teams to maintain Backstage or multiple OSS Docker stacks.
- **Buyer vs. User Personas:** *Buyer* = IT Director / Ops Lead / InfoSec Manager (credit-card authority up to \$1K/yr); *User* = Paralegals, CPAs, HR, clinicians, and developers needing fast daily utilities; *Creator (Phase 2)* = Data analysts, DevOps/security engineers, and OSS micro-tool authors.
- **Stirling-PDF Crossover & Positioning (`DEC-09`):** Live research shows Stirling-PDF Team at **~\$1/user/mo** (~$240/yr for 20 users) undercuts QuickTools' \$950/yr flat tier below ~80 seats. QuickTools Vault therefore positions **against Adobe Acrobat Pro seat spend** and wins on four differentiators Stirling-PDF and `IT-Tools` lack:
  1. **100% browser-local execution** (zero server-side file transit or RAM spikes),
  2. **6-domain breadth (`100` tools in one UI)** for both technical and non-technical staff,
  3. **`0` GPL/AGPL production dependencies** (`73` permissive SBOM components vs. `IT-Tools` GPL-3.0),
  4. **Turnkey IT Security Packet** (`101/101` HAR zero-egress proof + destructive PDF redaction canary + `/intranet` 1-page PDF brief).
- **Registry Analog Validated:** Raycast Teams (**\$20/user/mo**) proves organizations pay for governed, curated private utility stores—directly supporting `DEC-06`.

---

## Chapter 4 — Product, Two-Ring & Technical Architecture *(Topics 14–15, 20–25)*

*Full logical/physical/trust/data-flow diagrams, Ring 2 `postMessage` contract, and alternatives:* **[Two_Ring_Architecture.md](./two-ring-architecture.md)**.

- **Implemented Ring 1 Stack (`[VERIFIED — INSPECTED]` at `810ed2a`):**
  - **Framework & Bundling:** Next.js `16.4.6` (App Router, Turbopack, `output: 'standalone'`), React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.5`, Node `24`.
  - **Modular Tool Engine:** `100` tools in `src/config/tools/` (6 category modules) routed through 6 unified `next/dynamic` (`ssr: false`) domain dispatchers (`128` client JS chunks) with shared `ToolLoadingFallback.tsx` and `src/hooks/useObjectUrl.ts`.
  - **UX & Discovery:** `Ctrl+K` `CommandPalette`, `<5 ms` local `WorkflowFinder`, Magic Paste router, `#qt=` zero-server Base64URL state sharing (`src/lib/sharing/url-state.ts` declarative v2 adapters), offline QR, 1200×630 PNG result cards, PWA Service Worker (`public/sw.js`), and dynamic `/intranet` IT Brief page (`src/app/intranet/page.tsx`).
  - **Data & APIs:** Zero backend database (`src/app/api/` does not exist); ephemeral browser memory for files; `localStorage` for favorites/recents/KPIs.
  - **Deployment Topology:** Multi-stage Node 24 Alpine `Dockerfile` (`UID 1001`, `HEALTHCHECK`) + `docker-compose.yml` (`read_only: true`, `cap_drop: ALL`, `no-new-privileges:true`, `tmpfs /tmp`).
- **Proposed Ring 2 Stack (`[PROPOSAL / UNVALIDATED]` — Phase 2):** Separate origin (`labs.*`), opaque-origin `<iframe sandbox="allow-scripts">` (`connect-src 'none'`), schema-validated `postMessage` bridge, and versioned immutable creator bundles.

---

## Chapter 5 — Zero-Egress Security, Threat Model & Verification *(Topics 16–17, 37)*

*Full threat inventory grounded in `src/proxy.ts` (`L10–L43`), `C-03`, `C-05`, and verification plan:* **[Zero_Egress_Threat_Model.md](./zero-egress-threat-model.md)**.

- **Current Enforcement (`[VERIFIED — INSPECTED]`):** `src/proxy.ts` stamps per-request Base64 UUID CSP nonces (`default-src 'self'`, `script-src 'self' 'nonce-...' 'strict-dynamic' 'wasm-unsafe-eval'`, `connect-src 'self' blob: data:`, `object-src 'none'`, `form-action 'self'`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`). `PdfRedactor.tsx` (`0ff8cff`) performs true destructive `2.2x` pixel-flattened redaction into a fresh `PDFDocument` with Info metadata stripped (Canary Test #6 verified).
- **Honest Remaining Security Gaps (`[GAP / CONTRADICTION]`):**
  - `C-03`: Add explicit `frame-src 'none'` to `src/proxy.ts` (currently inherited via `default-src 'self'`).
  - `C-05`: Add adversarial negative-canary egress test (`fetch()`/`<img>`/`<form>`/`window.open()`) and Docker `--internal` network CI check.
  - No third-party penetration test, SLSA signing, or SOC 2 certification is claimed.

---

## Chapter 6 — Verified Utility Registry & Trust Framework *(Topics 18–19)*

*Full 7-tier trust model (T1 Published → T7 Independently Certified), manifest contract, and standards applicability (CycloneDX, NIST SSDF, SLSA, OWASP, SOC 2):* **[Verified_Utility_Registry.md](../governance/verified-utility-registry.md)**.

---

## Chapter 7 — Dual Go-To-Market Strategies (Track A vs. Track B) *(Topics 26–27, 31–33)*

Enterprise Intranet distribution and Creator Ecosystem acquisition are strictly separated:
- **Track A — B2B Intranet Phase 1 Execution Plan:** **[enterprise-phase1-execution-plan.md](../planning/enterprise-phase1-execution-plan.md)** (`EXP-003` `Show HN` + `r/selfhosted` → parallel `EXP-001` async DMs → warm `EXP-002` concierge pilots; kill gates `G1`–`G4`).
- **Track B — Developer & Data Creator Pilot Plan (Phase 2):** **[creator-pilot-plan.md](../planning/creator-pilot-plan.md)** (10–15 founding creators, 20–30 T4-verified Ring 2 tools, enterprise pack royalty share; **hard-gated behind Track A hitting `G3`**).
- **Product Domain — Micro-Tool Publishing & Creator Experience (`[PROPOSAL / UNVALIDATED]`):** **[micro-tool-publishing-and-creator-experience.md](../product/micro-tool-publishing-and-creator-experience.md)** (Creator Studio, 10-step upload & publishing workflow, lifecycle `DRAFT → PUBLISHED`, 20-entity data model, `PUB-001`–`PUB-020` acceptance criteria, and strict separation of presentation media from executable packages).

---

## Chapter 8 — Business Model, Monetisation & Pricing Hypotheses *(Topics 28–30)*

- **Cost Structure (`[VERIFIED — INSPECTED]`):** Near-zero marginal compute COGS (100% browser-local execution, zero backend DB). Primary costs are dependency/CVE maintenance and B2B onboarding/support (`G4` guardrail: `<= 4 hrs/team/yr` for `>= 80%` gross margin).
- **Ratified Commercial & Legal Floor (`[OWNER DECISION]` — `DEC-07`):**
  1. **Free Public Edition:** Ad-free, no-login browser tools (top-of-funnel + "Ask IT to Self-Host" bridge to `/intranet`).
  2. **Team Compliance Intranet — `$950/yr` flat site license:** Unlimited internal users on 1 intranet host; **strict no-custom-MSA / no-custom-security-questionnaire boundary** (click-through license + self-serve IT Security Packet only).
  3. **Founding Enterprise Air-Gapped — `$3,600/yr` flat (time-limited cap):** Offline `.tar` + `.sha256` drops with capped support/CVE window; post-validation Enterprise pricing will sit higher if buyers require formal SLAs or custom procurement.
- **Unvalidated Status (`[PROPOSAL / UNVALIDATED]`):** Zero paid customers (`E1` ceiling); CAC, conversion rate, and retention are unmeasured (`MISSING — NOT STATED`).

---

## Chapter 9 — Evidence-Led Product Roadmap & Engineering Plan *(Topics 34–36, 38–39)*

| Phase | Objective | Status | Gate / Exit Condition |
| :--- | :--- | :---: | :--- |
| **Phase 0–1A: Ring 1 Core & Intranet MSP** | 100 modular tools, CSP nonce, SBOM, HAR audit, Docker Compose, destructive PDF redaction, `/intranet` brief | `TESTED` (`810ed2a`) | Wave 3 QA passes (`Independent_QA_Report.md`). |
| **Phase 1B: Commercial Field Validation** | Run `EXP-003`, `EXP-001`, `EXP-002` (zero new app code) | `OWNER APPROVAL REQUIRED` (`DEC-08` releases post-Wave 3) | Pass `G1` (`>=6/15` pain), `G2` (`>=15` inbound), `G3` (`>=3` paid pilots), `G4` (`<=4 hrs/team/yr`). |
| **Phase 1C: Hardening & Procurement Polish** | Add `frame-src 'none'` (`C-03`), negative-canary egress + Docker `--internal` (`C-05`), SLSA `.tar` signing, `/intranet` `DEC-07` copy sync | `NOT STARTED` (Post-`G1`/`G2`) | Negative canary fails on injected leak; `--internal` Docker smoke passes in CI. |
| **Phase 2A: Build-Time Git/PR Registry** | Zero-DB Git/PR submissions, automated CI (`T1–T4`), cookieless static Ring 2 sandbox, curated bundles (validates Hypotheses A & B; does **not** validate C) | `NOT STARTED` (Gated on `DEC-03` `G3`) | `>=10` devs submit `>=20` T4 tools; `>=3` intranet buyers request curated packs; separate self-hosted Git / offline distribution evaluated. |
| **Phase 2B: Workspace-Split Creator Studio** | Separate `apps/ring2-studio` + `apps/ring2-sandbox`, 10-table schema (+ conditional 11th `org_memberships`), thumbnails, drafts, versions, RBAC (validates Hypothesis C) | `NOT STARTED` (Gated on Phase 2A & Owner OpEx approval) | All 7 Ring 2 security gates pass (incl. HTTP `CSP: sandbox`, WebRTC canary, private media authz); `PUB-001`–`PUB-020` verified. |

- **Operational Model & KPIs:** Standard fast-paced engineering (`DEC-05` — `npm run verify:fast`, `npm test`, `npm run audit:cve`, `npm run test:egress`, GitHub Actions `verify` + `docker-smoke` + monthly cron). Product KPIs: `G1`–`G4` commercial gates, `0` High/Critical CVEs, `0` external requests, `100%` E2E pass rate.

---

## Chapter 10 — Risks, Mitigations, Assumptions & Contradictions *(Topics 40–41, 44–45)*

- **Top Risks:** (1) `E1` commercial validation risk (zero buyer proof yet); (2) Stirling-PDF pricing undercut below 80 seats (mitigated by `DEC-09` Acrobat Pro + 6-domain browser-local wedge); (3) Procurement drag on \$950 tier (mitigated by `DEC-07` no-custom-MSA rule); (4) Missing negative-canary egress test (`C-05`).
- **Active Contradictions & Minor Drift Logged:**
  - `C-03` (**Closed** via `EV-15` — explicit `frame-src 'none'` added to `src/proxy.ts`).
  - `C-04` (**Closed** via `EV-15` — stale `check:gates` comment removed from `Dockerfile` L15).
  - `C-05` (**Open — Intentionally Deferred Post-`EXP-003`** — Negative-canary egress test & Docker `--internal` CI check).
  - `C-08` (**Closed** via `EV-15` — `src/app/intranet/page.tsx` and `IntranetActions.tsx` reconciled with `DEC-07` no-custom-MSA & Founding Enterprise cap and `"Checksum-verified offline .tar"`).

---

## Chapter 11 — Decisions, Evidence & Owner-Reserved Gates *(Topics 42–43, 46)*

- **Decision Register:** **[Decision_Register.md](../governance/decision-register.md)** (`DEC-01`–`DEC-09`).
- **Evidence Register:** **[Evidence_Register.md](../governance/evidence-register.md)** (populated with Wave 3 verbatim commands, exit codes, and timestamps).
- **Remaining Owner-Reserved Gates:**
  1. Final go-ahead to publish `EXP-003` (`Show HN` / `r/selfhosted`) & send `EXP-001` outreach once Wave 3 QA completes (`DEC-08`).
  2. Repo visibility confirmation (`Public` vs. `Private` `mailto:` swap on `/intranet`).
  3. Authorization for any future application source edits (`C-03`, `C-04`, `C-05`, `C-08`).

---

## Chapter 12 — Implementation Status, Validation Status & Sources *(Topics 47–49)*

- **Audit Scorecard (14 Categories):** **[Audit_Scorecard.md](../qa/audit-scorecard.md)**.
- **Historical & Supporting Index:** **[Documentation_Index.md](../index.md)**.
- **Live Research Sources (`2026-12-14`):** `stirling.com`, `stirlingpdf.com`, `smallpdf.com`, `retool.com`, `softr.io`, `raycast.com`, `spotify.com`, `github.com/gchq/CyberChef`, `docker.com` (`corentinth/it-tools`), `nist.gov` (SP 800-218 SSDF), `cyclonedx.org`, `anchore.com`, `cycode.com`.
