# Competitor & Market Validation Research — QuickTools Vault (`v4.0`)

> **Research Date:** `2026-12-14` (Live Web Search) | **Commercial Evidence Ceiling:** `E1` (Desk + Build Verified; `0` `E2`–`E4` Field Proof)  
> **Parent Hub:** [Canonical_Blueprint_v4.0.md](../architecture/canonical-blueprint-v4.0.md)

---

## 1. Live-Sourced Competitive Landscape (`2026-12-14`)

*(All pricing and feature data below were collected via live web search on `2026-12-14`, replacing prior `[TO VERIFY]` estimates.)*

| Competitor | Category | Verified Pricing & Licensing | Security & Enterprise Capabilities | Strengths | Weaknesses / QuickTools Vault Wedge |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Stirling-PDF** *(stirling.com, stirlingpdf.com, github.com)* | Open-Core Self-Hosted PDF (`Docker`/K8s/Java) | Free up to 5 self-hosted users; Team **~\$1/user/mo** (or ~\$99/mo for 100 users); Enterprise custom quote | Server-side processing (air-gap capable), OAuth2/OIDC, SAML 2.0 + SCIM (Enterprise), audit logs, ClamAV + Presidio hooks, Tesseract OCR | Deep PDF feature set, REST APIs, OCR, strong self-hosted adoption | **Server-side file processing** (RAM/disk spikes & server-side file transit); PDF-only. **Pricing crossover:** cheaper than QuickTools \$950/yr below ~80 users (see §2). |
| **Adobe Acrobat Pro for Teams** *(adobe.com / reseller benchmarks)* | Incumbent Enterprise PDF Suite | **\$23.99–\$27.99/user/mo** annual commitment (~₹33,510/seat/yr in India) | Admin Console, OCR, e-signatures, redaction, M365/Drive integrations | Industry standard for full desktop authoring & legally binding e-sign | **Massive license overhang:** 20–50 seats cost **\$5,760–\$16,794/yr** even when staff only need merge, split, convert, and redaction. |
| **Smallpdf Business** *(smallpdf.com)* | Cloud PDF Utilities | Team **\$7–\$8/user/mo** annual (\$10–\$12 monthly); Business/Enterprise custom quote | Cloud-first upload processing, centralized billing & roles | Dominant SEO, simple UX for non-technical users | **Cloud file uploads** violate regulated law, CPA, and healthcare DLP/compliance policies. |
| **IT-Tools** *(CorentinTh/it-tools, docker.com)* | OSS Self-Hosted Dev Toolbox | **Free / GPL-3.0** | Self-hosted Docker container; no commercial SLA or compliance packet | Clean UI, popular in `r/selfhosted` homelabs | **GPL-3.0 license**, developer-only scope (no PDF/finance/HR tools), no IT Security Packet / SBOM / HAR proof. |
| **CyberChef** *(gchq/CyberChef, github.com)* | OSS Browser Crypto/Data Tool | **Free / Apache-2.0** | Browser-local, GCHQ origin, Docker image | Unmatched depth for security analysts & encoding chains | Intimidating UI for non-technical staff (legal, HR, accounting); no PDF/office suite. |
| **Retool (Self-Hosted)** *(retool.com, softr.io)* | Internal Low-Code Platform | Self-hosting **Enterprise-only**; custom quote (industry median **~\$66,000+/yr**) | VPC/air-gapped, SAML/SCIM, audit logs, granular RBAC | Powerful custom DB-backed internal apps | Priced and engineered for large enterprises with dedicated builders; overkill for everyday file utilities. |
| **Raycast Teams / Enterprise** *(raycast.com)* | Extensible Launcher & Private Team Store | Teams Pro+ **\$20/user/mo** (\$240/yr); Enterprise custom | SOC 2 Type II, SAML/SCIM, private extension store, AI allow-lists, MDM | **Validates `DEC-06`:** proves teams pay for governed, curated internal utility stores | Desktop-bound launcher + cloud AI focus; not a zero-egress browser intranet suite. |
| **Backstage** *(CNCF / Spotify, github.com)* | Open-Source Internal Developer Portal | **Free / OSS** (high internal engineering TCO; commercial Spotify Portal available) | `catalog-info.yaml`, Scaffolder templates, plugin ecosystem | Enterprise standard for microservice catalogs | Requires dedicated platform engineers; completely unsuited to 20–150 person law/CPA/healthcare firms. |

---

## 2. Critical Commercial Insight: The Stirling-PDF Pricing Crossover

Live research uncovered a decisive pricing reality that shapes QuickTools Vault's positioning:
- **Stirling-PDF Team** at **~\$1/user/mo** costs **~\$240/yr for 20 users** and **~\$600/yr for 50 users**, crossing above QuickTools Vault's **\$950/yr flat site tier** only around **~80+ users**.
- **Strategic Implication:** QuickTools Vault **cannot** win a 20–50 person deal by pitching "cheaper self-hosted PDF than Stirling-PDF." Instead, QuickTools Vault must anchor its commercial wedge on **four concrete differentiators**:
  1. **Anchor against Adobe Acrobat Pro seats** (\$24–\$28/user/mo = \$5,760–\$16,794/yr for 20–50 staff): Replacing even **4 Acrobat Pro seats** pays for the entire **\$950/yr flat site license** for the whole firm.
  2. **100% Browser-Local Execution (Zero Server File Transit):** Unlike Stirling-PDF (Java server processing uploaded PDFs in server memory/disk), QuickTools Vault processes files strictly inside the employee's browser with **0 bytes uploaded** and **0 backend database**.
  3. **6-Domain Breadth (100 Tools in One UI):** Replaces Stirling-PDF + IT-Tools + CyberChef + online image/finance converters with a single container non-technical HR, legal, and accounting staff can actually use.
  4. **Permissive Supply-Chain Hygiene (`0` GPL/AGPL) + Turnkey IT Security Packet:** Unlike `IT-Tools` (GPL-3.0), QuickTools Vault ships `73` permissive production deps, `0` High/Critical CVEs, CI-verified `101/101` HAR zero-egress proof, and a Playwright-verified destructive PDF redaction canary.

---

## 3. Enterprise Procurement & Security Assurance Reality (`2026-12-14`)

Live research on **NIST SP 800-218 (SSDF)**, **OpenSSF SLSA**, and **OWASP CycloneDX** (*nist.gov, cyclonedx.org, anchore.com, cycode.com*, accessed `2026-12-14`) confirms that modern InfoSec buyers increasingly bypass 200-question spreadsheets when vendors provide **machine-verifiable artifacts**:
1. **CycloneDX SBOM** (`security/sbom.cyclonedx.json`) — Ready today.
2. **Automated CVE & Egress Proofs** (`npm run audit:cve`, `security/zero-egress-report.json`, Playwright redaction canary) — Ready today.
3. **SLSA Build Provenance** — Not yet implemented; high-leverage Phase 2 differentiator for air-gapped Enterprise tiers.
4. **Procurement Friction Rule (`[OWNER DECISION]`):** At **\$950/yr**, filling out custom 200-question vendor questionnaires or negotiating custom MSAs destroys unit economics. The \$950/yr tier MUST remain click-through / credit-card purchase with the self-serve IT Security Packet only.

---

## 4. Facts vs. Unvalidated Hypotheses

| Classification | Claims |
| :--- | :--- |
| **Established Market Facts (`E1`)** | Competitor pricing above (Stirling-PDF, Adobe Acrobat Pro, Smallpdf, Raycast, Retool); IT-Tools is GPL-3.0; CycloneDX/SSDF/SLSA are recognized enterprise intake standards. |
| **Unvalidated Hypotheses (`E0` — Must Test in `EXP-001`–`EXP-003`)** | (1) 20–150 person law/CPA/healthcare firms experience acute cloud-utility block pain (`G1`); (2) IT Security Packet + destructive PDF redaction drives `>= 15` inbound requests (`G2`); (3) buyers will pay `$950/yr` flat without custom MSAs (`G3`); (4) support burden stays `<= 4 hrs/team/yr` (`G4`). |

### Recommended Initial Customer Segment (Beachhead ICP)
**20–150 person Law Firms, CPA/Accounting Practices, and Healthcare/Compliance Groups** — large enough to feel acute Adobe Acrobat Pro seat spend and strict DLP blocks on Smallpdf/iLovePDF, yet lean enough to lack a dedicated platform-engineering team to maintain multiple OSS containers (Stirling-PDF + IT-Tools + CyberChef).
