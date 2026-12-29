# Two-Ring Architecture Specification — QuickTools Vault (`v4.0`)

> **Status:** `IMPLEMENTED` *(Ring 1 Core Vault)* | `DOCUMENTED` *(Ring 2 Community Sandbox — Phase 2 Unbuilt)*  
> **Parent Hub:** [Canonical_Blueprint_v4.0.md](./canonical-blueprint-v4.0.md) | **Related:** [Zero_Egress_Threat_Model.md](./zero-egress-threat-model.md), [Verified_Utility_Registry.md](../governance/verified-utility-registry.md)  
> **Authority:** `DEC-02` `[DELEGATED DECISION — UNVALIDATED]` + `DEC-06` `[OWNER DECISION]` (2026-12-14)

---

## 1. Architectural Rationale & Isolation Thesis

Combining compliance-grade B2B intranet utilities and third-party community micro-tools inside a single origin or container creates a fatal trust contradiction: any user-generated script sharing origin with Ring 1 inherits access to `localStorage`, IndexedDB, Service Worker caches, and corporate intranet trust.

The **Two-Ring Architecture** enforces **hard origin, runtime, and packaging separation** between:
- **Ring 1 — QuickTools Vault Core (First-Party Compliance Vault):** `[VERIFIED — INSPECTED]` Currently implemented at `810ed2a` (100 modular browser-local tools, strict per-request CSP nonce, standalone Node 24 Docker image, zero backend DB). **No third-party or unverified community code ever enters Ring 1.**
- **Ring 2 — Community / Labs Sandbox (Third-Party Creator Ecosystem):** `[PROPOSAL / UNVALIDATED]` Separate origin (`labs.*` or isolated ephemeral subdomain), separate sandboxed execution (`<iframe sandbox="allow-scripts">` with opaque `null` origin and `connect-src 'none'`), and separate telemetry/storage. Promotion from Ring 2 → Ring 1 requires passing the full [Verified Utility Registry](../governance/verified-utility-registry.md) security audit, deterministic tests, and IP/license clearance.

---

## 2. Logical, Physical & Trust-Boundary Architecture

```mermaid
flowchart TB
  subgraph R1["RING 1: First-Party Compliance Core (Implemented at 810ed2a)"]
    direction TB
    P1["src/proxy.ts (Per-Request CSP Nonce, Zero External Egress)"]
    APP1["Next.js 16 Standalone App (100 Modular Tools, 6 Dynamic Dispatchers)"]
    BR1["Browser Memory Runtime (Canvas, SubtleCrypto, pdf-lib, local pdfjs-dist worker)"]
    INT1["/intranet + Client-Side 1-Page IT Security Brief (pdf-lib)"]
    P1 --> APP1 --> BR1
    P1 --> INT1 --> BR1
  end

  subgraph TB_GATE["TRUST & PROMOTION BOUNDARY (Zero Shared Origin / Zero Shared Storage)"]
    REG["Verified Utility Registry Gate (SLSA Provenance + SBOM + Negative-Canary Egress + License Audit)"]
  end

  subgraph R2["RING 2: Community / Labs Sandbox (Phase 2 — Unbuilt Proposal)"]
    direction TB
    P2["Separate Origin (labs.quicktools.* / Ephemeral Per-Tool Subdomain)"]
    SBX["Opaque-Origin Sandbox (<iframe sandbox='allow-scripts'>, connect-src 'none')"]
    META["Creator Profiles, Manifests, Ratings & Discovery API (Opt-In Public Origin Only)"]
    P2 --> SBX
    P2 --> META
  end

  R2 -. "Formal Promotion Only (Offline Signed Release)" .-> REG
  REG -. "Approved First-Party / Certified Bundle" .-> R1
```

---

## 3. Ring-by-Ring Responsibility & Control Matrix

| Control Dimension | Ring 1 — Core Vault (`IMPLEMENTED` at `810ed2a`) | Ring 2 — Community Sandbox (`NOT STARTED` — Phase 2) |
| :--- | :--- | :--- |
| **Purpose** | Mission-critical daily utilities for regulated teams & air-gapped intranets | Creator publishing, community discovery, experimental micro-tools |
| **Code Provenance** | 100% first-party repository (`src/components/workspace/engines/*`) | Third-party creator bundles with signed manifest (`tool.manifest.json`) |
| **Execution Environment** | Main browser context under strict CSP nonce + local `/vendor/pdfjs/` worker | Opaque-origin `<iframe sandbox="allow-scripts">` (no `allow-same-origin`, no `allow-top-navigation`, no `allow-popups`) |
| **Network Policy** | `connect-src 'self' blob: data:` (browser); Docker `--internal` network (`internal: true`, no internet gateway) | `connect-src 'none'`, `default-src 'none'`, `script-src 'nonce-...'` inside sandbox iframe |
| **Storage & Telemetry** | `localStorage` prefs only (`0` server telemetry); `#qt=` URL fragment sharing | Separate origin storage; optional public usage counters on discovery origin only (never in Ring 1 intranet builds) |
| **Authentication / AuthZ** | None required in Phase 1 (delegated to buyer's reverse proxy / internal SSO gateway) | Creator OAuth / GitHub identity for publishing & provenance signing |
| **Deployment Topology** | Self-hosted Docker Compose (`read_only`, `UID 1001`, `cap_drop: ALL`) or static edge | Cloud-hosted public registry + optional enterprise mirror of approved Ring 2 bundles |
| **Update Mechanism** | Versioned Docker image / offline `.tar` + `.sha256` release bundles | Immutable versioned tool bundles (`@creator/tool@semver`); pinning required for enterprise mirrors |
| **Failure & Recovery** | Stateless container (`restart: unless-stopped`, `HEALTHCHECK`); browser refresh resets state | Iframe crash isolated per tool; host shell terminates runaway Worker/iframe via watchdog timeout |

---

## 4. Data Flow & Communication Boundaries

```mermaid
sequenceDiagram
  participant U as Employee Browser
  participant R1 as Ring 1 Container (Intranet)
  participant W as Local pdfjs/WebCrypto Worker
  Note over U,R1: Phase 1 Intranet Flow (Verified at 810ed2a)
  U->>R1: GET /tools/pdf-redactor (Internal VLAN only)
  R1-->>U: HTML + Per-Request CSP Nonce + Per-Tool JS Chunk
  U->>W: Local File Bytes (In-Memory ArrayBuffer — 0 Bytes Sent to Server)
  W-->>U: Pixel-Flattened Redacted PDF Blob (Metadata Stripped)
  Note over U,R1: Zero External Egress Enforced by Browser CSP + Container Network Policy
```

### Ring 2 Sandbox PostMessage Contract (`[PROPOSAL / UNVALIDATED]`)
When Ring 2 is built in Phase 2, the host shell and sandboxed tool iframe communicate **exclusively** via a versioned, schema-validated `window.postMessage` bridge:
- `qt.init`: Host passes read-only theme tokens and locale (no cookies, no auth tokens, no parent DOM).
- `qt.file.transfer`: Host transfers user-selected `ArrayBuffer` via Transferable Objects only on explicit user gesture.
- `qt.export.blob`: Sandbox returns output `ArrayBuffer` + declared MIME type; host validates MIME allowlist before triggering `downloadBlob`.
- **Hard Prohibition:** Ring 2 iframes are forbidden from reading `window.parent`, accessing `localStorage`/`IndexedDB` on the host origin, or initiating top-level navigations.

---

## 5. Alternatives Evaluated (`DEC-02`)

| Alternative | Why Rejected |
| :--- | :--- |
| **Single-Origin Plugin System (like legacy WordPress / unisolated JS extensions)** | Any compromised community tool could read Ring 1 local storage, tamper with PDF redaction output, or bypass intranet trust. Unacceptable for legal/healthcare buyers. |
| **Server-Side Container-per-Tool Execution (like SaaS sandboxes)** | Reintroduces server-side file uploads, violates the core zero-server-file thesis, and spikes infrastructure/COGS per user. |
| **Pure Desktop App (Electron / Tauri)** | Adds IT endpoint-packaging friction (code signing, MDM distribution, OS updates) vs. a single internal URL served from one Docker container. |

---

## 6. Acceptance Criteria for Ring 2 Graduation (Phase 2 Gate)
1. Ring 2 runs on a distinct origin (`origin(R2) !== origin(R1)`) verified by automated Playwright cross-origin isolation tests.
2. Sandboxed iframe omits `allow-same-origin` and enforces `connect-src 'none'` + `frame-ancestors` allowlist.
3. Negative-canary test proves a malicious Ring 2 script attempting `fetch()`, `<img>`, `<form>`, `window.open()`, or `parent.localStorage` fails with zero leakage.
4. Ring 1 Docker images contain **zero** Ring 2 runtime code unless explicitly promoted via a signed Registry release.
