# Two-Ring Architecture Decision Analysis (`DEC-10` vs. Alternatives)

> **Status:** `[DELEGATED DECISION — UNVALIDATED]` *(Adopted Working Direction: Phase 2A → Phase 2B; Preserves `DEC-03` & Owner OpEx Gates)*  
> **Date:** `2026-12-14` | **Related:** [micro-tool-publishing-architecture-review.md](./micro-tool-publishing-architecture-review.md), [dec-10-validation-report.md](./dec-10-validation-report.md), [two-ring-architecture.md](../architecture/two-ring-architecture.md)

---

## 1. Core Architectural Question

How should QuickTools Vault evolve from a **100-tool stateless, zero-database compliance vault (Ring 1)** into a **creator-powered micro-tool publishing platform (Ring 2)** without breaking Ring 1's air-gapped Docker Intranet moat (`73` permissive production deps, `0` High/Critical CVEs, `0` external requests, zero backend DB)?

---

## 2. Three-Way Architecture Comparison

| Evaluation Dimension | Revised `DEC-10` — Strict Workspace-Split Two-Ring (Stateless Ring 1 + Dynamic Ring 2 DB/API/Sandbox) | Alternative 1 — Single-App Unified Next.js + `ENABLE_STUDIO` Feature Flag | Alternative 2 — Build-Time Git/PR Registry (Zero Runtime DB — Raycast / Homebrew / Backstage Model) |
| :--- | :--- | :--- | :--- |
| **Complexity** | **High.** Separate workspace apps (`apps/ring1-vault`, `apps/ring2-studio`, `apps/ring2-sandbox`, `packages/ui`), Postgres, OAuth/OIDC, dual object buckets, quarantine scanner, cookieless wildcard sandbox DNS. | **Medium-High.** Single repo/app, but conditional `proxy.ts`, dual-mode layouts, and feature-flag gating create brittle failure modes. | **Low.** GitHub PRs + CI runner (`T1–T4`, SBOM, CVE, egress canary) + static JSON catalog & versioned bundles. Zero runtime DB/API/auth code. |
| **Operational Cost** | **High.** Managed Postgres, S3-compatible buckets, auth provider, isolated scan workers, monitoring, backups, abuse/DMCA ops. | **Medium-High** (same cloud infra when enabled, plus heavier Ring 1 container images). | **Very Low.** Static hosting + GitHub Actions CI minutes (~$0 idle OpEx). |
| **Scalability** | **High** (10,000+ tools, instant drafts, real-time RBAC, incremental publishes). | **Medium** (coupled scaling between static tools and studio APIs). | **Medium** (ideal for 10–1,000 curated tools; requires decoupled manifest + per-tool bundles beyond ~1k tools). |
| **Security & Ring 1 Isolation** | **High — IF AND ONLY IF strictly split into separate workspace packages/apps.** *(Original `DEC-10` placing `src/app/api/studio/*` inside Ring 1's app tree is rejected.)* | **Poor for Ring 1.** Bloats Ring 1 CycloneDX SBOM (`73` → `200+` deps), expands CVE churn, and risks misconfiguration exposing DB/upload routes in intranet containers. | **Highest.** Zero runtime DB/SQLi/IDOR/session-hijack surface; signed Git commits + immutable CI provenance; native air-gapped `.tar` mirroring. |
| **Maintainability** | **Medium.** Shared UI via `packages/ui`; clean boundaries, two release pipelines. | **Poor long-term.** Feature-flag spaghetti across middleware, build configs, and tests. | **High.** Standard Git/PR developer workflow; zero DB migrations or session bugs. |
| **Deployment** | Ring 1: unchanged stateless Docker. Ring 2: cloud PaaS/K8s + Postgres + S3 + wildcard sandbox domain. | Single Docker image with env flags — **weakens** the "zero-DB air-gapped container" buyer pitch. | Ring 1: unchanged. Ring 2: static CDN/container deploy; enterprise mirror is a signed static bundle. |
| **Enterprise Adoption** | Strong for Ring 1; Ring 2 requires enterprise SSO/RBAC + private mirror sync. | **Weak.** Regulated legal/healthcare IT buyers reject dormant DB/auth/upload code inside an air-gapped container. | **Very Strong for Phase 2A.** Directly matches `DEC-06` (*Verified Utility Registry*) and enterprise GitOps/air-gap expectations; weak only for non-technical creators needing UI drafts (`PUB-008`) or runtime `RESTRICTED` ACLs (`PUB-015`). |

---

## 3. Preserving Ring 1 Value & Safe Component Reuse

Ring 1's existing 100 static tools **must never be redesigned or coupled to Ring 2's runtime**:
- **Zero Failure Propagation:** A Ring 2 database outage, auth provider incident, or upload spike has **zero** blast radius on Ring 1 (separate processes, origins, containers, and dependency trees).
- **Safe Component Reuse:** Extract only pure, zero-backend UI primitives (`src/components/ui/*`, `CATEGORY_THEMES`, `sanitize-html.ts`, `useObjectUrl.ts`) into a shared internal workspace package (`packages/ui`) when Phase 2 starts—never import Ring 2 DB/auth modules into Ring 1.
- **No Cross-Ring Auth Sharing:** Ring 1 has no user accounts in Phase 1 (delegated to buyer's reverse proxy/SSO); Ring 2 creator sessions live strictly on Ring 2 Studio's origin and are never readable by Ring 1 or Ring 2's cookieless sandbox domain.

---

## 4. Adopted Working Architecture (`DEC-10` — Delegated Staged Path)

1. **Reject Alternative 1** (Single-App + Feature Flag) permanently — it compromises Ring 1's compliance moat.
2. **Adopt Staged Phase 2A → Phase 2B as the `[DELEGATED DECISION — UNVALIDATED]` Working Direction:**
   - **Phase 2A (Build-Time Git/PR Registry — Preferred First Step):** After Track A satisfies `DEC-03` (`G1`–`G3`), launch the creator pilot (`10–15` founding developers) via Git PRs + automated CI (`T1–T4` SBOM/CVE/negative-canary egress) + a cookieless static Ring 2 sandbox origin.
   - **Phase 2B (Workspace-Split Creator Studio — Full YouTube-Style Experience):** Conditional later phase delivering `apps/ring2-studio` + cookieless `apps/ring2-sandbox` + the validated **10-table relational schema** (+ conditional 11th `org_memberships`) and dual isolated storage buckets for dynamic publishing, thumbnails, descriptions, version management, and `RESTRICTED` RBAC.

### Explicit Separation of Validation Hypotheses & Connectivity
Phase 2A must measure **three separate hypotheses** and never conflate them:
- **Hypothesis A:** Developer willingness to submit micro-tools through Git/PR.
- **Hypothesis B:** Enterprise willingness to purchase curated micro-tool bundles.
- **Hypothesis C:** Non-technical creator demand for self-service YouTube-style publishing (upload, thumbnail, description, click Publish). **Success in A or B does NOT validate C.**

**Zero Runtime DB ≠ Zero External Connectivity:** An externally hosted GitHub PR workflow still relies on external cloud infrastructure during submission/CI and is **not** automatically air-gapped or zero-egress. **Self-hosted Git** and **offline checksum/signed bundle distribution** must be evaluated as separate enterprise deployment options.
