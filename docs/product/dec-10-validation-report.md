# `DEC-10` Validation Report — Seven-Table Data Model & Publishing Architecture

> **Decision Under Review:** `DEC-10` (`[DELEGATED DECISION — UNVALIDATED]`) | **Date:** `2026-12-14`  
> **Verdict:** **`REVISE REQUIRED`** — Do **NOT** retain the 7-table schema or in-repo `src/app/api/studio/*` placement as-is. Revise to a **strict workspace-split architecture** and a **10-table minimal sound schema** (11 tables if org-level `RESTRICTED` grants ship in MVP).

---

## 1. Validation Verdict on Original 7-Table Model

The original 7 tables (`creators`, `tools`, `tool_tags`, `tool_versions`, `media_assets`, `verification_records`, `audit_events`) were evaluated against `PUB-001`–`PUB-020` and Spec §4–§16. **Eight concrete structural defects** were found:

| # | Structural Defect | Affected Requirement(s) | Impact |
| :---: | :--- | :--- | :--- |
| **1** | **Dangling FK (`tool_versions.package_asset_id`)** — no `package_assets` table exists; `media_assets` is Bucket A image-only | `PUB-017`, Spec §16 | Breaks referential integrity and blurs media vs. executable package separation. |
| **2** | **Unimplementable `RESTRICTED` visibility** — no `visibility_grants` (or `org_memberships`) table | `PUB-015` | Cannot enforce designated user/group/org access or enterprise admin overrides. |
| **3** | **Missing human review workflow table** — conflates automated `verification_records` and append-only `audit_events` with human review decisions | `PUB-010` | Cannot cleanly track reviewer assignment, `CHANGES_REQUESTED`, rejection reason codes, or moderation holds. |
| **4** | **Missing mandatory columns** — lacks `approved_at`, `submitted_at`, `archived_at`, `creators.auth_provider` + `role`, and `tool_versions.license_spdx` + `permissions_json` | `PUB-001`, `PUB-012`, Spec §7, §12 | Blocks immutable approval timestamps, admin role checks, and permission-change re-review triggers. |
| **5** | **Listing vs. Version Status Conflation** — single undefined `status` on both `tools` and `tool_versions` | `PUB-008`, `PUB-010`, `PUB-011`, `PUB-016` | Prevents keeping `v1.0` `PUBLISHED` while `v2.0` is `UNDER_REVIEW`. |
| **6** | **Missing Uniqueness & Rollback Constraints** — no `UNIQUE (tool_id, semver)` and unguarded circular `tools.current_version_id` FK | `PUB-016` | Allows duplicate version numbers or pointing `current_version_id` to an unapproved/different tool's version. |
| **7** | **Missing Immutability & Soft-Delete Guards** — no DB triggers blocking `UPDATE` on `published_at`/`package_sha256`/`audit_events` or `DELETE` on `tools` | `PUB-012`, `PUB-019` | Allows silent timestamp tampering or slug squatting/phishing via hard deletes. |
| **8** | **Missing Taxonomy & Tag-Cap Constraints** — unconstrained `primary_category` text and unbounded `tool_tags` | `PUB-006`, `PUB-007` | Permits invalid categories and tag spam. |

---

## 2. Validated Minimal Sound Schema (`10` Tables + Optional `11th`)

| # | Table | Purpose & Key Columns | Mandatory Integrity / Immutability Constraints |
| :---: | :--- | :--- | :--- |
| **1** | `creators` | `id` (UUID), `handle` (UNIQUE), `display_name`, `org_name`, `auth_provider` (`github\|oidc`), `auth_provider_id`, `role` (`creator\|reviewer\|admin`), `verified_tier`, `created_at` | `UNIQUE (auth_provider, auth_provider_id)`; `created_at` immutable |
| **2** | `tools` | `id` (UUID), `slug` (UNIQUE, permanently reserved), `creator_id` (FK), `title`, `short_description`, `detailed_description_md`, `primary_category`, `secondary_category`, `visibility` (`PUBLIC\|PRIVATE\|RESTRICTED`), `listing_status` (`DRAFT\|PUBLISHED\|SUSPENDED\|ARCHIVED\|WITHDRAWN`), `current_version_id` (nullable FK), `thumbnail_asset_id` (nullable FK), `created_at`, `published_at`, `updated_at`, `archived_at` | `CHECK (primary_category IN (...6 categories...))`; composite FK `(id, current_version_id) → tool_versions(tool_id, id)`; `ON DELETE RESTRICT` (soft-delete via `archived_at`); DB trigger makes `created_at` & first `published_at` immutable |
| **3** | `tool_tags` | `tool_id` (FK), `tag` (lowercase normalized) | `PRIMARY KEY (tool_id, tag)`; max-8 tags per tool enforced in app + trigger |
| **4** | `tool_versions` | `id` (UUID), `tool_id` (FK), `semver`, `release_notes`, `license_spdx`, `permissions_json`, `manifest_json`, `version_status` (`DRAFT\|SUBMITTED\|VALIDATING\|UNDER_REVIEW\|CHANGES_REQUESTED\|APPROVED\|PUBLISHED\|REJECTED\|SUPERSEDED\|REVOKED`), `uploaded_at`, `submitted_at`, `approved_at`, `published_at` | `UNIQUE (tool_id, semver)`; `uploaded_at`/`published_at` immutable once set; `v2.0` never inherits `v1.0` verification |
| **5** | `package_assets` | `id` (UUID), `tool_version_id` (UNIQUE FK), `bucket_stage` (`quarantine\|approved\|revoked`), `storage_key`, `byte_size`, `sha256`, `scan_verdict`, `uploaded_at` | Strict Bucket B isolation (non-executable at rest); `sha256` immutable |
| **6** | `media_assets` | `id` (UUID), `tool_id` (FK), `visibility_scope` (`public\|private`), `kind` (`thumbnail\|screenshot`), `storage_key`, `mime_type`, `width`, `height`, `sha256`, `created_at` | Strict Bucket A image-only allowlist (`image/webp`, `image/png`, `image/jpeg`); private tools require signed authenticated reads (`Cache-Control: private, no-store`) |
| **7** | `visibility_grants` | `id` (UUID), `tool_id` (FK), `grantee_type` (`creator\|org`), `grantee_id`, `granted_by` (FK), `created_at`, `expires_at` | Required for `PUB-015` `RESTRICTED` access + enterprise admin override |
| **8** | `review_records` | `id` (UUID), `tool_version_id` (FK), `reviewer_id` (FK), `decision` (`APPROVED\|CHANGES_REQUESTED\|REJECTED\|SUSPENDED`), `reason_code`, `notes`, `created_at` | Required for `PUB-010` human review & moderation workflow |
| **9** | `verification_records` | `id` (UUID), `tool_version_id` (FK), `tier` (`T1..T7`), `verdict` (`PASS\|FAIL\|REVOKED`), `evidence_json`, `verified_at` | Strictly bound to `tool_version_id` (version-specific trust) |
| **10** | `audit_events` | `id` (UUID), `entity_type`, `entity_id`, `tool_version_id` (nullable), `actor_id`, `prev_status`, `new_status`, `reason`, `evidence_ref`, `created_at` | Append-only; DB trigger blocks `UPDATE` and `DELETE` |
| *(11)* | *`org_memberships` (Optional MVP)* | `org_id`, `creator_id`, `org_role` (`member\|admin`) | Add only if org-level `RESTRICTED` grants ship in Phase 2B MVP rather than user-only grants |

---

## 3. Updated `DEC-10` Classification & Acceptance Criteria

`DEC-10` is adopted as the active **`[DELEGATED DECISION — UNVALIDATED]`** working direction (not an Owner decision and not an approval to incur infrastructure expenditure). Execution remains gated on:
1. Preserving **`DEC-03`**: Track A (`EXP-003`/`EXP-001`/`EXP-002`) must satisfy `G1`–`G3` (`>= 3` paid intranet pilots) before Phase 2A engineering starts.
2. Explicit Owner authorization before incurring any Ring 2 cloud DB/storage/DNS expenditure or legal/external commitments (Phase 2B).
3. All 7 security & integrity verification gates in [micro-tool-publishing-architecture-review.md](./micro-tool-publishing-architecture-review.md) §3 passing in automated CI.
