# Micro-Tool Publishing Implementation Roadmap (`v4.0`)

> **Status:** `[PROPOSAL / UNVALIDATED]` *(Phase 2 Delivery Plan — Hard-Gated Behind Track A `G3` Paid Intranet Validation per `DEC-03`)*  
> **Parent Hub:** [canonical-blueprint-v4.0.md](../architecture/canonical-blueprint-v4.0.md) | **Gap Assessment:** [micro-tool-publishing-implementation-gap-assessment.md](./micro-tool-publishing-implementation-gap-assessment.md) | **Crosswalk:** [micro-tool-publishing-requirement-crosswalk.md](./micro-tool-publishing-requirement-crosswalk.md)

---

## Entry Gate & Staged Phase 2A → Phase 2B Sequencing (`DEC-03` & `DEC-10`)
- **Hard Track A Gate (`DEC-03` — Owner-Approved):** Track A (`EXP-003` + `EXP-001` + `EXP-002`) must satisfy `G1`–`G3` (`>= 3` paid Intranet pilots) before any Ring 2 engineering begins.
- **Phase 2A First (Build-Time Git/PR Registry, Zero Runtime DB):** Validates **Hypothesis A** (developer Git/PR submissions) and **Hypothesis B** (enterprise curated-bundle demand). Does **not** validate **Hypothesis C** (non-technical self-service creator publishing). Note: **zero runtime database ≠ zero external connectivity** — externally hosted GitHub workflows are distinct from self-hosted Git and offline air-gapped bundle distribution.
- **Phase 2B (Steps 1–10 Below — Separate Workspace-Split Creator Studio):** Conditional later phase delivering the full YouTube-style creator experience (`apps/ring2-studio` + cookieless `apps/ring2-sandbox` + 10-table relational schema + conditional 11th `org_memberships`), subject to Owner infrastructure expenditure approval.

---

## Dependency-Aware Publishing Foundation Roadmap (Steps 1–10)

| Step | Milestone | Covers (`PUB-*`) | Dependencies | Concrete Deliverables | Acceptance / Exit Test |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **1** | **Workspace Split & Core Schema (`10` Tables)** | `PUB-002`, `PUB-003`, `PUB-012`, `PUB-016` | Ring 2 DB provisioned; `apps/ring1-vault` separated from `apps/ring2-studio` | Provision `10`-table schema (`creators`, `tools`, `tool_tags`, `tool_versions`, `package_assets`, `media_assets`, `visibility_grants`, `review_records`, `verification_records`, `audit_events`) with `UNIQUE(tool_id, semver)`, `ON DELETE RESTRICT`, and immutability triggers | Schema & migration tests verify UUID immutability, slug reservation, duplicate-version rejection, and Ring 1 SBOM stays `73` deps |
| **2** | **Creator Identity & Association** | `PUB-001`, `PUB-014` | Step 1 | GitHub/OIDC creator auth on `apps/ring2-studio`, `creators.role` (`creator\|reviewer\|admin`), `/creators/[handle]` profile page, creator attribution card in `packages/ui` | Auth integration test confirms every draft/submission requires authenticated `creator_id` and admin routes enforce role |
| **3** | **Thumbnail Upload & Scoped Media Storage** | `PUB-005`, `PUB-018` | Step 1, 2 | `media_assets` upload API in isolated worker, magic-byte MIME validation, 16:9 WebP/PNG re-encode, authenticated signed reads (`Cache-Control: private, no-store`) for `PRIVATE`/`RESTRICTED` tools | E2E test rejects polyglot/SVG/oversized uploads, verifies private thumbnails return `403/404` to unauthorized users, and passes `0` external egress |
| **4** | **Descriptions, Categories & Tags** | `PUB-004`, `PUB-006`, `PUB-007` | Step 1 | Structured short + Markdown detailed description editor sanitized via `sanitize-html.ts`, controlled 6-category CHECK constraint, normalized `tool_tags` (max 8) | Unit XSS test strips hostile Markdown; invalid categories & >8 tags rejected server-side |
| **5** | **Versioned Draft, Quarantine & Review Workflow** | `PUB-008`, `PUB-009`, `PUB-010`, `PUB-017`, `PUB-019` | Steps 1–4 | Separate `listing_status` vs. `version_status` state machine, quarantined `package_assets` intake (isolated worker, Zip Slip/Bomb rejection, never auto-executed), `review_records` queue, draft preview, append-only `audit_events` | E2E test saves draft, previews privately, uploads versioned package into quarantine without execution, and logs `audit_events` |
| **6** | **Automatic Immutable UTC Timestamps** | `PUB-012`, `PUB-019` | Steps 1, 5 | Server-enforced UTC `created_at`, `uploaded_at`, `submitted_at`, `approved_at`, `published_at`, `updated_at` with DB immutability triggers | Integration test proves DB rejects mutations to `published_at`/`package_sha256`/`audit_events` |
| **7** | **Ring 2 Dedicated Presentation Pages** | `PUB-013`, `PUB-014`, `PUB-020` | Steps 2–6 | Extract shared `ToolPresentationView` to `packages/ui`; mount Ring 2 `/tools/[slug]` strictly on Ring 2 origin (`labs.*`) with thumbnail hero, structured docs, creator card, changelog, and verification summary | Playwright E2E verifies Ring 1 (`100/100` untouched) and Ring 2 published fixture render cleanly with `0` console/CSP errors |
| **8** | **Publication, Visibility & Cookieless Sandbox** | `PUB-011`, `PUB-015`, `PUB-018`, `PUB-020` | Steps 5–7 | Server-enforced `visibility_grants` (`PUBLIC`/`PRIVATE`/`RESTRICTED`) + Ring 2 discovery index; cookieless sandbox domain (`<hash>.sandbox.*`) with HTTP `CSP: sandbox allow-scripts; default-src 'none'`, `COOP`/`COEP`/`CORP`, `X-DNS-Prefetch-Control: off`, `MessageChannel`, and 15-surface negative-canary egress test (`V-05`, incl. WebRTC & direct-URL bypass) | AuthZ IDOR tests pass; direct-URL sandbox bypass blocked; negative-canary egress probes (incl. WebRTC STUN) fail harness loudly |
| **9** | **Version Promotion, Verification & Rollback** | `PUB-016`, `PUB-017` | Steps 5–8 | `verification_records` (T1–T7), permission-change re-review trigger (`permissions_json`), WORM/Object Lock + SRI digest verification on `tool-packages-approved`, safe rollback of `tools.current_version_id` | Integration test proves `v2.0` starts unverified even when `v1.0` is `T4`, and rollback restores `v1.0` cleanly |
| **10** | **Creator Studio Dashboard** | `PUB-001`–`PUB-020` | Steps 1–9 | `/studio` shell (`Overview`, `My Tools`, `Drafts`, `Publish New Tool` wizard, `Submissions & Reviews`, `Versions`, `Creator Profile`) built with `packages/ui` | End-to-end Creator Studio journey test (`Draft → Thumbnail → Quarantined Package → Review → Publish → Sandboxed Run`) passes all 7 security gates |

---

## Explicitly Deferred Subsequent Phases (Not in Publishing MVP)
- **Phase 3 (Demonstrations & Community):** Platform-hosted demonstration videos, user ratings/helpful votes, comments, bug reports, collections, creator following, and moderation appeal queues.
- **Phase 4 (Analytics & Ecosystem Monetization):** Privacy-safe creator analytics (`views` vs. `executions`, honoring `DEC-04` origin-split telemetry), recommendations, enterprise private registries, and creator revenue share from enterprise bundle royalties.
