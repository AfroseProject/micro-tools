# Developer & Data Creator Pilot Plan (Track B) — QuickTools Vault (`v4.0`)

> **Status:** `DOCUMENTED` *(Phase 2 — `NOT STARTED`, Explicitly Gated Behind Track A `G1`–`G3` Validation)*  
> **Parent Hub:** [Canonical_Blueprint_v4.0.md](../architecture/canonical-blueprint-v4.0.md) | **Separate From:** [Enterprise_Phase1_Execution_Plan.md](./enterprise-phase1-execution-plan.md) (Track A)

---

## 1. Why Track B Is Strictly Separate from Track A

Enterprise IT buyers (Track A) and independent developers/data analysts (Track B) have fundamentally different motivations, trust models, and acquisition channels:
- **Track A Buyers** pay for **risk reduction, compliance proof, and zero-maintenance self-hosting** (Ring 1 strictly first-party).
- **Track B Creators** participate for **distribution, portfolio visibility, developer utility, and B2B royalty upside** (Ring 2 isolated sandbox).
- Conflating the two prematurely would either bloat Phase 1 with unvalidated creator infrastructure or pollute Ring 1 with untrusted community code. **Track B starts ONLY after Track A validates `G1`–`G3` (`>= 3` paid intranet pilots) and the Ring 2 opaque-origin sandbox passes security acceptance tests.**

---

## 2. Target Creator Personas & Initial Tool Categories

- **Primary Creator Personas:**
  1. **Data Analysts & Spreadsheet Power Users:** Build specialized CSV/Parquet/Excel cleaners, financial calculators, and compliance validators.
  2. **Security & DevOps Engineers:** Build offline parsers (YAML/Terraform/K8s/SSL/X.509/ASN.1), log anonymizers, and policy linters.
  3. **Domain Specialists (Legal/CPA/Healthcare Ops):** Build jurisdiction-specific tax, billing, redaction, or form-checking utilities.
- **High-Signal Initial Ring 2 Categories:** Data & CSV/Parquet Pipelines, DevOps/Cloud Config Validators, Domain-Specific Financial/Tax Calculators, and Niche Document/Metadata Inspectors.

---

## 3. Publishing Standards & Sandbox Isolation (`[PROPOSAL / UNVALIDATED]`)

Every Track B pilot submission must meet **Tier T1–T4** of [Verified_Utility_Registry.md](../governance/verified-utility-registry.md):
1. **Declarative Manifest (`tool.manifest.json`):** Declares `id`, immutable `SemVer`, permissive SPDX license (`MIT`/`Apache-2.0`/`BSD-3-Clause`/`ISC`), and `network: false`.
2. **Zero-Egress Sandbox Execution:** Runs strictly inside Ring 2's opaque-origin `<iframe sandbox="allow-scripts">` with `connect-src 'none'` and schema-validated `postMessage` file handoff (see [Two_Ring_Architecture.md](../architecture/two-ring-architecture.md)).
3. **Automated CI Verification:** Must include a deterministic Playwright input→output test fixture, pass `0` High/Critical CVEs on its CycloneDX SBOM, and pass the negative-canary egress check.

---

## 4. Creator Acquisition, Incentives & Pilot Economics (`[PROPOSAL / UNVALIDATED]`)

- **Pilot Size (Phase 2):** Recruit **10–15 founding creators** directly from `Show HN`, `r/selfhosted`, GitHub OSS maintainers (single-purpose CLI/web utility authors), and data-engineering communities to ship **20–30 verified Ring 2 tools**.
- **Creator Incentives (No Ad-Pool Dependency):**
  1. **Instant Zero-Infrastructure Distribution:** Creators publish pure client-side JS/WASM tools with zero hosting bill, zero auth boilerplate, and an automated **T4 Security Reviewed** badge.
  2. **Enterprise Distribution Royalties (Post-Track A):** When an enterprise intranet buyer opts into a curated Ring 2 pack containing a creator's **T5/T6-approved** tool, QuickTools shares a transparent percentage of that pack's enterprise subscription revenue (hypothesis: `20%–30%` pool weighted by verified intranet bundle inclusion—requires post-Phase 1 validation).
  3. **Attribution & Portfolio Links:** Public creator profiles with verified GitHub provenance, tool usage stats (opt-in public origin only), and sponsor links.

---

## 5. Pilot Entry & Exit Criteria

- **Entry Gate (Hard Prerequisite):** Track A achieves `E4` (`>= 3` paid intranet pilots) AND Ring 2 opaque-origin sandbox passes cross-origin + negative-canary Playwright security tests.
- **Pilot Success Metrics (60-Day Window):**
  - `>= 10` active creators publish `>= 20` tools reaching **Tier T4 (Security Reviewed)**.
  - `>= 80%` of submissions pass automated zero-egress + SBOM CI checks within 2 revisions.
  - `>= 3` Track A intranet customers request inclusion of at least 1 Ring 2 verified pack in their internal catalog.
- **Kill Criterion:** If `< 5` creators complete T4 verification or `0` enterprise buyers show interest in Ring 2 curated packs, keep QuickTools Vault focused strictly on first-party Ring 1 expansion.
