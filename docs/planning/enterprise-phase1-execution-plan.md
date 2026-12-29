# B2B Intranet Phase 1 Execution Plan (Track A) — QuickTools Vault (`v4.0`)

> **Status:** `DOCUMENTED` *(Code Prerequisites `0ff8cff` `TESTED`; External Validation `EXP-003`/`EXP-001` `OWNER APPROVAL REQUIRED` Held Until Wave 3 QA Completes)*  
> **Parent Hub:** [Canonical_Blueprint_v4.0.md](../architecture/canonical-blueprint-v4.0.md) | **Separate From:** [Creator_Pilot_Plan.md](./creator-pilot-plan.md) (Track B)

---

## 1. Strategic Objective & Scope Boundary

Validate commercial willingness-to-pay (`E2` → `E4`) for the **Self-Hosted Docker Intranet Edition** (Ring 1 First-Party Core) **without** building billing servers, SAML/OIDC, or Ring 2 creator infrastructure prematurely.

- **Beachhead ICP:** 20–150 person Law Firms, CPA/Accounting Practices, and Healthcare/Compliance Groups with strict bans on uploading client files to cloud utilities (Smallpdf, iLovePDF) and high Adobe Acrobat Pro seat spend.
- **Buyer Persona:** IT Director, Managing Partner / Ops Lead, or InfoSec Manager (corporate credit-card authority up to \$1,000/yr).
- **User Persona:** Paralegals, accountants, HR coordinators, clinicians, and developers needing daily PDF redaction/merge/split, image conversion, and JSON/JWT/crypto utilities.
- **MVP Scope (Already Built & Verified at `810ed2a`):**
  - 100 modular browser-local tools across 6 categories (`128` client JS chunks).
  - Destructive pixel-flattened PDF Redactor (`PdfRedactor.tsx`, Test #6 canary verified).
  - Dynamic `/intranet` landing page + client-side 1-page "Forward to IT" PDF brief (Test #7 verified).
  - Hardened Node 24 Alpine Docker Compose package (`Dockerfile`, `docker-compose.yml`) + `security/IT_SECURITY_PACKET.md` (`101/101` HAR `0` external reqs, `73`-comp CycloneDX SBOM, `0` High/Crit CVEs).

---

## 2. Commercial & Legal Floor (`[OWNER DECISION]` — `DEC-07`)

| Tier | Price Hypothesis | Legal / Procurement Boundary | Included Deliverables |
| :--- | :--- | :--- | :--- |
| **Team Compliance Intranet** *(Default Pilot Offer)* | **\$950 / year** flat site license (unlimited internal users on 1 intranet host) | **Strict no-custom-MSA & no-custom-security-questionnaire boundary** (standard click-through license + self-serve IT Security Packet only) | All 100 tools, Docker Compose package, CycloneDX SBOM, HAR zero-egress proof, destructive PDF redaction proof, 14-day trial |
| **Founding Enterprise Air-Gapped** *(Time-Limited Cap)* | **\$3,600 / year** flat *(explicitly labeled Founding rate; post-validation Enterprise pricing will sit higher if custom SLAs/procurement are required)* | Capped support/CVE turnaround window; signed offline `.tar` + `.sha256` bundles | Everything in Team tier + offline `.tar`/`.sha256` release drops + reverse-proxy/SSO header onboarding guidance |

---

## 3. Execution Sequence (`EXP-003` → `EXP-001` → `EXP-002`)

1. **Pre-Launch Technical & Copy Check (Before Public `EXP-003`):** Confirm GitHub Actions (`verify` + `docker-smoke`) green on `810ed2a`, confirm repo visibility (`Public` for GitHub Issue trial CTA, or swap `/intranet` button to `mailto:` if `Private`), and with Owner source-edit authorization reconcile `src/app/intranet/page.tsx` (`C-08`: add `DEC-07` "no-custom-MSA" & "Founding Enterprise" caps and change L169 `"Signed offline .tar"` → `"Checksum-verified offline .tar"` since SLSA signing is Phase 2).
2. **`EXP-003` (Primary — 48–72 Hour Inbound Pull-Test):**
   - Publish open technical teardown on **`Show HN`** (76-char title) and **`r/selfhosted`** (skip `r/netsec`).
   - Highlight the two concrete wedges over Stirling-PDF / IT-Tools: **destructive pixel-flattened PDF redaction** (with Playwright canary proof) and **1-page client-side "Forward to IT" PDF brief** on `/intranet`.
   - Tag every inbound response as **`work/compliance`** vs. **`homelab/personal`** to keep `G2` honest.
3. **`EXP-001` (Parallel — Async-First Behavioral Discovery):**
   - Send 15–20 async single-question DMs to IT/Ops/Legal leads at 20–150 person law, CPA, and healthcare firms:
     > *"Quick question—when sites like Smallpdf or iLovePDF are blocked for compliance, what does your team actually use for quick PDF merges, splits, or redactions?"*
   - Follow up with the urgency check: *"Has anyone actually opened an IT ticket or requested budget to fix that workflow, or is it mostly just a minor annoyance?"*
4. **`EXP-002` (Warm Leads Only — Manual Concierge Pilot):**
   - Deliver a 14-day self-hosted Docker evaluation manually (`docker save` tar + SHA-256 + `docker-compose.yml` + `security/IT_SECURITY_PACKET.md` + 30-min onboarding call) leading with the flat **\$950/yr** site tier on direct invoice.

---

## 4. Acceptance Criteria, Kill Gates (`G1`–`G4`) & Risks

| Gate | Metric | Pass Threshold | Kill / Pivot Rule |
| :---: | :--- | :--- | :--- |
| **`G1`** | Problem Severity (`EXP-001`) | `>= 6/15` report a recent (<90d) cloud-utility block or active compliance ban | `< 4/15` → Kill/pivot value prop |
| **`G2`** | Inbound Pull (`EXP-003`) | `>= 15` inbound requests in 7 days (tracked `work/compliance` vs `homelab`) | `< 5` AND `G1 < 4/15` → Kill; if `G1 >= 6/15` & `G2 < 5` → channel mismatch (pivot to direct legal/CPA outreach) |
| **`G3`** | Paid Pilots (`EXP-002`) | `>= 3` paid pilots (`E4`) within 30 days | `< 3` → Re-evaluate pricing/tiering before writing Phase 2 code |
| **`G4`** | Support Burden | `<= 4 hrs/team/yr` manual onboarding + support (`>= 80%` effective gross margin) | `> 4 hrs/team/yr` → Tighten self-serve Docker docs or raise Enterprise price floor |

- **Key Risks & Mitigations:**
  - *Stirling-PDF undercut below 80 seats:* Never compete on "cheaper PDF-only Docker"; anchor against Adobe Acrobat Pro seat spend (\$5.7K–\$16.8K/yr) + 6-domain breadth + zero server-side file transit.
  - *Procurement drag at \$950/yr:* Enforce the no-custom-MSA / click-through rule strictly; route custom questionnaire buyers to Enterprise.
  - *Large-PDF browser RAM limits:* Disclose honestly that browser-local rasterization targets everyday office/legal PDFs (1–50 pages), not 500-page batch OCR pipelines.
