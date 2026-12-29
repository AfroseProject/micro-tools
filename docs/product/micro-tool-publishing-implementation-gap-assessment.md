# Micro-Tool Publishing Implementation Gap Assessment (`v4.0`)

> **Inspected Commit:** `7f3f248` (`origin/main`) | **Date:** `2026-12-14`  
> **Crosswalk:** [micro-tool-publishing-requirement-crosswalk.md](./micro-tool-publishing-requirement-crosswalk.md) | **Roadmap:** [micro-tool-publishing-implementation-roadmap.md](./micro-tool-publishing-implementation-roadmap.md)  
> **Governance Gate:** Per `DEC-03` & `DEC-06`, **zero Ring 2 publishing code should be written until Track A (`EXP-003`/`EXP-001`/`EXP-002`) validates `G1`–`G3` (`>= 3` paid intranet pilots).**

---

## 1. Executive Reality Check (`7f3f248` Baseline)

Commit `7f3f248` cleanly integrated the 23-section [Micro-Tool Publishing & Creator Experience Specification](./micro-tool-publishing-and-creator-experience.md) into `docs/product/`, `docs/index.md`, and `docs/architecture/canonical-blueprint-v4.0.md` with `0` broken internal Markdown links.

**Honest Implementation Maturity Against `PUB-001`–`PUB-020`:**
- **Fully Implemented for Dynamic Creator Publishing:** **`0 / 20`**
- **Partially Implemented (Strong Reusable Ring 1 Foundations):** **`6 / 20`** (`PUB-002`, `PUB-003`, `PUB-004`, `PUB-006`, `PUB-013`, `PUB-020`)
- **Tested for Ring 1 Only (Ring 2 Unbuilt):** **`1 / 20`** (`PUB-018` — strict CSP & `101/101` HAR zero-egress)
- **Not Started (New Backend/Ring 2 Capabilities Required):** **`13 / 20`** (`PUB-001`, `PUB-005`, `PUB-007`–`PUB-012`, `PUB-014`–`PUB-017`, `PUB-019`)

**Core Architectural Finding:** Today's QuickTools Vault is a **stateless, zero-database, first-party Next.js 16 application** (`src/app/api/` does not exist; `package.json` has zero DB, ORM, or auth dependencies). That is a **huge asset for Ring 1** (air-gapped Docker Intranet), and it means Ring 2 publishing MUST be added cleanly **without polluting Ring 1's stateless intranet container** (`DEC-02`, `DEC-04`, `DEC-10`).

---

## 2. Capability-by-Capability Audit (15 Inspected Areas)

| # | Capability Area | Current State at `7f3f248` | Reusable Assets (Do Not Rebuild) | Missing for Publishing MVP |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Tool Catalogue** | Static `TOOLS` array (`100` items across 6 files in `src/config/tools/`) | `CATEGORIES`, `CATEGORY_THEMES`, 4-col card UI in `src/app/page.tsx`, `CommandPalette`, `WorkflowFinder` | Dynamic catalog feed merging Ring 1 + Ring 2 `PUBLISHED` tools, thumbnail cards, tag/recent filters |
| **2** | **Tool Detail Pages** | Dynamic route `src/app/tools/[slug]/page.tsx` with JSON-LD, breadcrumb, `ToolWorkspace`, `ToolActionBar`, `ToolKpiBar` | Route shell, `ToolActionBar`, `ToolKpiBar`, `Related Tools` grid | Cover thumbnail hero, structured overview/limitations/privacy tabs, creator card, version history, verification badge |
| **3** | **Tool Metadata** | 6-field `MicroTool` (`id`, `slug`, `name`, `category`, `tech`, `description`) | `ToolCategory` union & `tests/unit/tools-registry.test.ts` invariants | Immutable UUID `tool_id`, `creator_id`, `tags`, `detailed_description`, `visibility`, `status`, UTC timestamps |
| **4** | **Creator Identity & Attribution** | None | `Card`, `Badge`, `Navbar` user slot | Auth (GitHub OAuth / OIDC), `creators` & `creator_profiles` tables, `/creators/[handle]` profile page |
| **5** | **Tool Upload & Registration** | None (`CUSTOM_TOOL_LOADERS` map in `ToolWorkspace.tsx` is empty placeholder) | `src/components/ui/FileDropzone.tsx`, `Button`, `Input`, `Textarea`, `Select` | Multi-step `/studio/publish` wizard, quarantined package upload API, `tool.manifest.json` schema validator |
| **6** | **Thumbnail & Image Handling** | Client-side Canvas image tools & `useObjectUrl` exist; no hosted thumbnails | `FileDropzone.tsx`, `src/hooks/useObjectUrl.ts`, `image-media/shared.tsx` | Server-side MIME/magic-byte check, 16:9 WebP/PNG resizing, platform-controlled media storage (separate from packages) |
| **7** | **Description Management** | Single plain-text `description` string | `src/lib/security/sanitize-html.ts` (OWASP allowlist sanitizer), `marked` | Structured Markdown editor with safe sanitized preview & claim-vs-verification guards |
| **8** | **Categories & Tags** | 6 strict categories implemented; zero tags | `CATEGORIES`, `CATEGORY_THEMES`, `Badge.tsx` | `tags` table + max-tag cap + search indexing |
| **9** | **Tool Versions** | None (single unversioned module per tool) | None | Immutable `tool_versions` (`SemVer`, changelog, SHA-256 package digest, rollback pointer) |
| **10** | **Publication Timestamps** | None (only `localStorage` usage `lastUsedAt`) | None | Server-generated immutable UTC timestamps (`created_at`, `uploaded_at`, `published_at`, `updated_at`, `approved_at`) |
| **11** | **Visibility & Permissions** | All 100 routes public; no RBAC or visibility rules | `src/proxy.ts` security header pipeline | Server-side `PUBLIC`/`PRIVATE`/`RESTRICTED` authorization + enterprise admin override |
| **12** | **Intranet Functionality** | `src/app/intranet/page.tsx`, `IntranetActions.tsx`, `Dockerfile`, `docker-compose.yml` (`TESTED`) | Entire Ring 1 Intranet stack & 1-page PDF brief | Optional Phase 2 enterprise allowlist mirror for approved Ring 2 bundles |
| **13** | **Verification Infrastructure** | `npm run verify:fast`, `audit:cve`, `sbom`, `test:e2e`, `test:egress` (`101/101` HAR) | Entire CI & Playwright verification harness | Automated per-submission Ring 2 CI runner (T1–T4 checks + negative-canary egress `C-05`) |
| **14** | **Database & Storage** | None (`0` DB, `0` `src/app/api/`, `0` object storage) | Local `localStorage` prefs (Ring 1 only) | Minimal relational DB (PostgreSQL / SQLite) + **two separate storage buckets** (Media vs. Quarantined/Approved Packages) |
| **15** | **Creator Studio Components** | None | `src/components/ui/*` primitives (`Button`, `Card`, `Input`, `Textarea`, `Select`, `Badge`, `FileDropzone`) | `/studio` dashboard, `My Tools`, `Drafts`, `Publish Wizard`, `Reviews`, `Versions` |

---

## 3. Revised Ring 2 Architecture (`DEC-10` — Post-Independent Review)

> **Independent Review Update:** See [dec-10-validation-report.md](./dec-10-validation-report.md), [two-ring-architecture-decision-analysis.md](./two-ring-architecture-decision-analysis.md), and [micro-tool-publishing-architecture-review.md](./micro-tool-publishing-architecture-review.md). The initial 7-table schema and in-repo `src/app/api/studio/*` placement were challenged and revised below:

1. **Strict Workspace Split (Ring 1 Stays 100% Stateless):** Ring 1 (`apps/ring1-vault`) retains `0` database/auth dependencies and `0` Ring 2 routes in its CycloneDX SBOM (`73` prod deps) and Docker build. Ring 2 deploys as separate workspace apps (`apps/ring2-studio` + cookieless `apps/ring2-sandbox`), sharing only pure UI primitives via `packages/ui`.
2. **Staged Phase 2A → 2B Option (Awaiting Owner Approval):** Recommend validating creator supply first with **Phase 2A (Build-Time Git/PR Registry — zero runtime DB)** before standing up **Phase 2B (Dynamic Creator Studio + Managed DB/S3)**.
3. **Validated Minimal Relational Schema (`10` Core Tables — Revised from 7):**
   - `creators`, `tools`, `tool_tags`, `tool_versions`, `package_assets`, `media_assets`, `visibility_grants`, `review_records`, `verification_records`, `audit_events` *(+ optional `org_memberships` if org-level `RESTRICTED` grants ship in MVP; see full constraints & immutability triggers in [dec-10-validation-report.md](./dec-10-validation-report.md))*.
4. **Strict Storage & Sandbox Separation:**
   - **Bucket A (`media-assets`, image-only MIME allowlist):** Public reads for `PUBLIC` tools; authenticated signed reads with `Cache-Control: private, no-store` for `PRIVATE`/`RESTRICTED` tools (zero external CDN).
   - **Bucket B (`tool-packages-quarantine` → `tool-packages-approved`, WORM/Object Lock, non-executable at rest):** Executed exclusively from a **cookieless sandbox domain** (`<hash>.sandbox.*`) with HTTP **`Content-Security-Policy: sandbox allow-scripts; default-src 'none'; ...`**, `COOP`/`COEP`/`CORP`, `X-DNS-Prefetch-Control: off`, `MessageChannel` host bridge, and WebRTC/navigation negative-canary tests.
