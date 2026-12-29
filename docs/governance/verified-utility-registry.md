# Verified Utility Registry Specification — QuickTools Vault (`v4.0`)

> **Status:** `DOCUMENTED` *(Phase 2 — `0%` Implemented in Code)*  
> **Parent Hub:** [Canonical_Blueprint_v4.0.md](../architecture/canonical-blueprint-v4.0.md) | **Authority:** `DEC-06` `[OWNER DECISION]` (2026-12-14)

---

## 1. Strategic Purpose (`DEC-06`)

The Owner ratified reframing the long-term "YouTube for Micro-Tools" vision into a **Verified Utility Registry backed by B2B Intranet Distribution**. Instead of chasing low-RPM consumer ad revenue on unverified web widgets, QuickTools Vault builds a **trust-stratified registry** where:
- **Creators** publish browser-local micro-tools with declarative permission manifests.
- **Automated Verification Pipelines** test functional behavior, zero-egress compliance, dependency CVEs, and license hygiene.
- **Enterprises** subscribe to curated, pinned, air-gap-ready intranet bundles drawn strictly from verified tiers (while Ring 1 remains 100% first-party).

---

## 2. Seven Distinct Trust Tiers (Never Conflated)

| Tier | State Name | What It Proves | Required Evidence | Eligible for Ring 1 Intranet? |
| :---: | :--- | :--- | :--- | :---: |
| **T1** | **Published** | Creator submitted source/bundle + `tool.manifest.json` | Valid schema, declared MIME types, MIT/Apache/BSD/ISC license | No (Ring 2 only) |
| **T2** | **Registered** | Creator identity verified (GitHub/OIDC) + immutable version hash | Signed commit/tag, SHA-256 bundle digest | No (Ring 2 only) |
| **T3** | **Functionally Tested** | Automated E2E fixture input → output passes in headless Chromium | Reproducible Playwright spec exit code `0` | No (Ring 2 only) |
| **T4** | **Security Reviewed** | Passed automated zero-egress negative-canary + SBOM (`0` High/Crit CVEs) + static XSS/DOM scan | Playwright CDP egress log + CycloneDX SBOM + audit JSON | No (Ring 2 Verified Badge) |
| **T5** | **Policy Compliant** | Meets specific enterprise policy pack (e.g., `0` GPL/AGPL, `0` external fonts, destructive redaction) | Policy-as-code evaluation report | Optional Ring 2 Enterprise Mirror |
| **T6** | **Enterprise Approved** | Buyer's internal InfoSec/IT admin explicitly allowlisted pinned `@creator/tool@semver` | Internal approval audit log entry | Enterprise Private Catalog |
| **T7** | **Independently Certified** | Third-party penetration test / formal external audit of bundle & build pipeline | Signed external assessor report (dated, scoped) | Highest Assurance Tier |

---

## 3. Applicable Standards & Procurement Mapping (Live Researched `2026-12-14`)

| Standard / Framework | Role in Registry | Mandatory or Situational? | Current Repo Alignment (`810ed2a`) |
| :--- | :--- | :--- | :--- |
| **OWASP CycloneDX (SBOM + VEX)** | Machine-readable dependency & license inventory for automated Trivy/Grype intake *(cyclonedx.org)* | **High-value baseline** for B2B procurement | **Implemented (`security/sbom.cyclonedx.json`, 73 comps)** |
| **NIST SP 800-218 (SSDF)** | Secure SDLC process attestation (code review, vuln handling, threat modeling) *(nist.gov)* | **Situational** (federal / regulated enterprise) | Partially aligned via CI + Threat Model; formal attestation doc not yet written |
| **OpenSSF SLSA (L1–L3)** | Cryptographically signed build provenance linking binary/image to exact git commit | **High-value Phase 2 upgrade** for air-gapped `.tar` drops | Not yet implemented (`NOT STARTED`) |
| **OWASP ASVS / XSS Guidance** | Input/output sanitization, CSP nonce enforcement, safe DOM rendering | **Mandatory engineering baseline** | Implemented (`src/proxy.ts`, `src/lib/security/sanitize-html.ts`) |
| **SOC 2 Type II / ISO 27001** | Organizational controls for SaaS vendors hosting customer data | **Not mandatory for Phase 1 air-gapped zero-DB container**; required only if QuickTools later hosts multi-tenant SaaS customer data | Not started (not claimed) |

---

## 4. Declarative Tool Manifest Contract (`tool.manifest.json` — `[PROPOSAL / UNVALIDATED]`)

Every Ring 2 submission must declare an auditable manifest:
- `id` (`@creator/slug`), `version` (strict SemVer, immutable once published), `license` (SPDX allowlist: `MIT`, `Apache-2.0`, `BSD-3-Clause`, `ISC`).
- `capabilities`: Explicit booleans (`network: false` required for Zero-Egress badge, `clipboard`, `fileInputMimeTypes`, `maxMemoryMb`).
- `provenance`: Git repository URL, commit SHA, build command, and CycloneDX SBOM hash.
- `testFixture`: Deterministic input/output Playwright verification script run inside an isolated CI runner.

---

## 5. Commercial & Competitive Positioning

Compared to **Chrome Web Store** (notorious for post-install malicious updates), **npm** (supply-chain typosquatting), **Raycast Private Team Store** (\$20/user/mo, desktop-only), and **Backstage** (high internal engineering maintenance), QuickTools' Verified Utility Registry focuses strictly on **browser-local, zero-egress utilities packaged for zero-maintenance intranet deployment**.

### Monetization Options Evaluated (`[PROPOSAL / UNVALIDATED]`)
- **Primary (Phase 1–2):** **Enterprise Intranet Subscriptions** (`$950/yr` flat site tier; `$3,600/yr` Founding Enterprise Air-Gapped) — pays for curated, CVE-patched, verified utility bundles.
- **Secondary (Phase 3, Post-Validation):** **Enterprise Registry Governance Add-On** (private internal tool hosting, approval workflows, pinned version mirrors, SLSA-signed offline drops) and **Creator Revenue Share** (funded from enterprise distribution royalties on enterprise-approved Ring 2 tools, *not* consumer display ads).
- **Explicitly Rejected:** Paid "pay-to-pass" security badges (corrupts trust) and ad-network monetization (contradicts zero-egress privacy).
