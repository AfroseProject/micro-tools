# Documentation Index — QuickTools Vault (`v4.0`)

> **Authoritative Entry Point:** [architecture/canonical-blueprint-v4.0.md](./architecture/canonical-blueprint-v4.0.md) | **Plain-English Summary:** [overview.txt](./overview.txt) | **Last Updated:** `2026-12-14`  
> Organized by 5S domain folders (`architecture/`, `governance/`, `planning/`, `qa/`, `archive/`) so any human or AI agent can navigate without duplication or conflicting sources of truth.

---

## 1. Architecture & Security (`docs/architecture/`)

| Document | Role / Single Source of Truth | Current Status |
| :--- | :--- | :---: |
| [canonical-blueprint-v4.0.md](./architecture/canonical-blueprint-v4.0.md) | **Master Hub** (12 chapters covering all 49 topics concisely, linking to standalone specs) | `DOCUMENTED` |
| [two-ring-architecture.md](./architecture/two-ring-architecture.md) | **Two-Ring Architecture Specification** (diagrams, trust boundaries, Ring 2 `postMessage` contract) | `IMPLEMENTED` *(R1)* / `DOCUMENTED` *(R2)* |
| [zero-egress-threat-model.md](./architecture/zero-egress-threat-model.md) | **Zero-Egress Threat Model & Verification Plan** (grounded in `src/proxy.ts`, `C-03` closed, `C-05` deferred) | `PARTIAL` *(Positive `TESTED`)* |
| [visual-blueprint.md](./architecture/visual-blueprint.md) | **Visual Architecture & Transformation Diagrams** (Mermaid maps for `QT-v2`) | `DOCUMENTED` |

## 2. Governance, Decisions & Evidence (`docs/governance/`)

| Document | Role / Single Source of Truth | Current Status |
| :--- | :--- | :---: |
| [decision-register.md](./governance/decision-register.md) | **Traceable Decision Register** (`DEC-01`–`DEC-09`, Owner-reserved vs. delegated) | `DOCUMENTED` |
| [evidence-register.md](./governance/evidence-register.md) | **Traceable Evidence Register** (`EV-01`–`EV-15`, verbatim commands, exit codes & timestamps) | `DOCUMENTED` (`TESTED` `EV-09`–`EV-15`) |
| [verified-utility-registry.md](./governance/verified-utility-registry.md) | **Verified Utility Registry Specification** (T1–T7 trust tiers, manifest schema, standards mapping) | `DOCUMENTED` *(Phase 2)* |

## 3. Strategy, Product & Execution Plans (`docs/planning/` & `docs/product/`)

| Document | Role / Single Source of Truth | Current Status |
| :--- | :--- | :---: |
| [enterprise-phase1-execution-plan.md](./planning/enterprise-phase1-execution-plan.md) | **Track A — B2B Intranet Phase 1 Execution Plan** (`EXP-003`→`EXP-001`→`EXP-002`, `G1`–`G4`, `DEC-07`) | `DOCUMENTED` *(Ready — `DEC-08` Released)* |
| [creator-pilot-plan.md](./planning/creator-pilot-plan.md) | **Track B — Developer & Data Creator Pilot Plan** (Phase 2, gated behind Track A `G3`) | `DOCUMENTED` *(Phase 2)* |
| [micro-tool-publishing-and-creator-experience.md](./product/micro-tool-publishing-and-creator-experience.md) | **Product Spec — Micro-Tool Publishing & Creator Experience** (Creator Studio, 10-step upload, `PUB-001`–`PUB-020`, media/package separation) | `[PROPOSAL / UNVALIDATED]` *(Phase 2)* |
| [micro-tool-publishing-implementation-gap-assessment.md](./product/micro-tool-publishing-implementation-gap-assessment.md) | **Implementation Gap Assessment (`7f3f248`)** (15-area capability audit, reusable assets, revised Ring 2 architecture) | `DOCUMENTED` *(Reconciled)* |
| [micro-tool-publishing-requirement-crosswalk.md](./product/micro-tool-publishing-requirement-crosswalk.md) | **Requirement Crosswalk (`PUB-001`–`PUB-020`)** (`0` full, `6` partial, `1` Ring 1 `TESTED`, `13` `NOT STARTED`) | `DOCUMENTED` *(Reconciled)* |
| [micro-tool-publishing-implementation-roadmap.md](./product/micro-tool-publishing-implementation-roadmap.md) | **Publishing Foundation Roadmap (Steps 1–10)** (re-ordered dependencies, gated behind Track A `G3`) | `[PROPOSAL / UNVALIDATED]` *(Phase 2)* |
| [micro-tool-publishing-architecture-review.md](./product/micro-tool-publishing-architecture-review.md) | **Independent Architecture & Security Review** (7 doc fixes, 15-surface sandbox/egress challenge, 7 verification gates) | `DOCUMENTED` *(Independent Review)* |
| [two-ring-architecture-decision-analysis.md](./product/two-ring-architecture-decision-analysis.md) | **Two-Ring Architecture Decision Analysis** (`DEC-10` vs. Single-App Flag vs. Build-Time Git/PR Registry) | `DOCUMENTED` *(Independent Review)* |
| [dec-10-validation-report.md](./product/dec-10-validation-report.md) | **`DEC-10` Data Model Validation Report** (`8` defects in 7-table draft → validated `10`-table schema) | `DOCUMENTED` *(Independent Review)* |
| [competitor-market-research.md](./planning/competitor-market-research.md) | **Live-Sourced Competitor & Standards Research** (`2026-12-14`, Stirling-PDF crossover analysis) | `DOCUMENTED` *(Desk `E1`)* |

## 4. Quality Assurance & Audits (`docs/qa/`)

| Document | Role / Single Source of Truth | Current Status |
| :--- | :--- | :---: |
| [audit-scorecard.md](./qa/audit-scorecard.md) | **14-Category Evidence-Backed Audit Scorecard** (honest `E1` ceiling) | `DOCUMENTED` |
| [independent-qa-report.md](./qa/independent-qa-report.md) | **Fresh-Context Independent QA Review** (adversarial review + remediation log) | `DOCUMENTED` *(Remediated)* |

## 5. Active Repository & Security Documentation (Root & `security/`)

| File | Purpose | Status |
| :--- | :--- | :--- |
| [README.md](../README.md) | Public repository quick start, 100-tool catalog, Docker Compose, verification commands | Active (`VERIFIED`) |
| [AGENTS.md](../AGENTS.md) | Next.js 16 agent rules | Active (`VERIFIED`) |
| [security/IT_SECURITY_PACKET.md](../security/IT_SECURITY_PACKET.md) | Buyer-ready IT Security & Compliance Packet (`101/101` HAR, SBOM, destructive redaction proof) | Active (`VERIFIED`) |
| [security/sbom.cyclonedx.json](../security/sbom.cyclonedx.json) | CycloneDX production SBOM (`73` components, `0` GPL/AGPL) | Active (`VERIFIED`) |
| [security/zero-egress-report.json](../security/zero-egress-report.json) | Playwright HAR zero-egress summary (`101/101` routes, `0` external requests) | Active (`VERIFIED`) |

## 6. Historical Lineage & Immutable Archives (Read-Only — Never Overwrite)

| File | Origin | Role |
| :--- | :--- | :--- |
| [Blueprint_Old.md](../Blueprint_Old.md) | Repo commit `9ff314a` | **Immutable baseline** retained untouched in root (`DEC-01` protected) |
| [archive/blueprint-current.md](./archive/blueprint-current.md) | Repo `v2.9.0` (`810ed2a`) | Historical repo-centric transformation log (`CHG-001`–`CHG-021`); superseded by `canonical-blueprint-v4.0.md` |
| `docs/archive/canonical-blueprint-v1.0.pdf` | Local archive (`7 pp.`, gitignored) | Preserved historical `v1.0` chat blueprint (`[VERIFIED — CHAT REPORTED]`) |
| `docs/archive/canonical-blueprint-v2.0.pdf` | Local archive (`8 pp.`, gitignored) | Preserved historical `v2.0` chat blueprint (`[VERIFIED — CHAT REPORTED]`) |
| `docs/archive/canonical-blueprint-v3.0.pdf` | Local archive (`9 pp.`, gitignored) | Preserved historical `v3.0` chat blueprint (`[VERIFIED — CHAT REPORTED]`) |
