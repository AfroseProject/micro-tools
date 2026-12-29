# Micro-Tool Publishing Architecture & Security Review (`v4.0`)

> **Reviewer:** Fresh-Context `Independent Architecture & Security Reviewer` (`59833ccb-b7df-419d-b743-e2e8dfea2497`)  
> **Inspected Baseline:** `7f3f248` (`origin/main`) + 6 uncommitted publishing docs | **Date:** `2026-12-14`  
> **Related:** [two-ring-architecture-decision-analysis.md](./two-ring-architecture-decision-analysis.md), [dec-10-validation-report.md](./dec-10-validation-report.md), [zero-egress-threat-model.md](../architecture/zero-egress-threat-model.md)

---

## 1. Documentation Reconciliation Findings (7 Factual Issues Caught & Fixed)

| # | Defect Identified in Uncommitted Docs | Ground-Truth Finding | Remediation Applied |
| :---: | :--- | :--- | :--- |
| **1** | `crosswalk.md` L11 counted `11` `NOT STARTED` rows while listing `13` IDs (`11+6+1=18≠20`) | Actual distribution: `13` `NOT STARTED`, `6` `PARTIALLY IMPLEMENTED`, `1` Ring 1 `TESTED` (`PUB-018`) | Fixed summary count to `13`. |
| **2** | `DEC-10` placed `src/app/api/studio/*` inside the same Next.js app tree as Ring 1 | Would pollute Ring 1's `package.json`, CycloneDX SBOM (`73` deps), CVE surface, and Docker build | Revised `DEC-10` to mandate a strict workspace/package split (`apps/ring1-vault`, `apps/ring2-studio`, `apps/ring2-sandbox`, `packages/ui`). |
| **3** | `crosswalk.md` (`PUB-015`) cited `src/proxy.ts` as reusable for API route authz | `src/proxy.ts` L52 explicitly excludes `api` (`!api|_next/static|...`) from its matcher | Corrected `PUB-015` to require dedicated Ring 2 API authz middleware. |
| **4** | `roadmap.md` Step 7 & `crosswalk.md` (`PUB-013`/`020`) proposed a unified `/tools/[slug]` reading Ring 1 + Ring 2 without scoping to Ring 2 origin | Violates `DEC-02` if run on Ring 1's origin/container | Scoped unified shell strictly to **Ring 2 (`labs.*`)**; Ring 1 stays 100% static/first-party. |
| **5** | Schema omissions: missing `approved_at`, dangling `tool_versions.package_asset_id` FK (no `package_assets` table), table-name drift (`creator_profiles`/`tags`) | 7-table schema had 8 concrete structural defects (see [dec-10-validation-report.md](./dec-10-validation-report.md)) | Revised schema from 7 → **10 minimal sound tables** (+ optional `org_memberships`). |
| **6** | `roadmap.md` dependency inversion: `tool_versions` was Step 9, *after* Steps 5 & 8 submitted, quarantined, and published packages | Package intake & review require `tool_versions` + `package_assets` before Step 5 | Re-ordered roadmap so `tool_versions` + `package_assets` land in Step 1/5 before submission & publishing. |
| **7** | Stale/circular evidence metadata: `evidence-register.md` header (`810ed2a`), `EV-02` (`L1–L58`, stale `C-03`), `zero-egress-threat-model.md` (`L38` → `L39`), `EV-16` self-citation | `src/proxy.ts` is 59 lines (`frame-src 'none'` at L19, `X-Content-Type-Options` at L39) | Corrected all line numbers, headers, and non-circular source paths. |

---

## 2. Deep Security Challenge: `sandbox="allow-scripts"` + `connect-src 'none'` (All 15 Surfaces)

`<iframe sandbox="allow-scripts">` + `connect-src 'none'` is **insufficient** as a standalone zero-egress or isolation proof. Below is the complete 15-surface analysis:

| # | Attack / Isolation Surface | What `sandbox="allow-scripts"` + `connect-src 'none'` Does **NOT** Block | Mandatory Defense-in-Depth Control |
| :---: | :--- | :--- | :--- |
| **1** | **Parent-Child Messaging** | Does not block `window.parent.postMessage(payload, '*')` flooding (UI freeze/OOM DoS) or prototype-pollution payloads; host cannot target opaque `null` origin safely. | Bind a per-launch `MessageChannel` (`port1`/`port2`); enforce strict schema, byte-size, and message-rate caps; never auto-trust sandbox output. |
| **2** | **`postMessage` Validation** | `event.origin` is `"null"` for *every* opaque-origin iframe, making origin checks useless. | Verify `event.source === iframe.contentWindow` + `MessageChannel` port identity; validate exported MIME types against strict allowlist (block SVG/HTML/executable downloads). |
| **3** | **Navigation & Form Submission** | `connect-src 'none'` does **not** govern `location.href` or `<meta http-equiv="refresh">` exfiltration via URL query strings or external OS URI schemes (`mailto:`, custom protocols). | Enforce restrictive `frame-src` on the **Ring 2 parent host**, `form-action 'none'` + `navigate-to 'none'` (where supported), and automated navigation-exfiltration canary tests. |
| **4** | **Resource Loading** | `connect-src 'none'` does **not** block `<img>`, `<link rel="prefetch|stylesheet">`, `<script src>`, `<audio>`, `<video>`, `@font-face`, CSS `url()`, or SVG `<image>`. | Enforce `default-src 'none'` + explicit `img-src`/`style-src`/`font-src`/`media-src`/`script-src` headers inside the sandbox response. |
| **5** | **WebSockets / WebTransport / Workers** | `connect-src 'none'` blocks WS/WebTransport/SSE, but `worker-src blob:` allows unlimited Blob Web Workers (CPU/RAM DoS). | Enforce host-side execution watchdog timeout and tear down runaway iframes cleanly. |
| **6** | **WebRTC (Critical Bypass)** | **`connect-src 'none'` does NOT block `RTCPeerConnection` STUN/TURN/ICE UDP/TCP traffic or DNS lookups** (`stun:<hex-secret>.attacker.com:3478`). | Static AST rejection of `RTCPeerConnection` in submission CI + runtime API removal + enterprise browser policy/OS egress block + explicit WebRTC negative-canary test. |
| **7** | **DNS Side-Channels** | `<link rel="dns-prefetch">`, WebRTC STUN hostnames, and speculative DNS resolution bypass HTTP-level checks; `src/proxy.ts` currently omits `X-DNS-Prefetch-Control: off`. | Add `X-DNS-Prefetch-Control: off` header + OS/Docker `--internal` network DNS isolation for intranet deployments. |
| **8** | **Browser Storage** | Opaque `null` origin blocks cookies/`localStorage`/`IndexedDB`/`Cache`/OPFS, but does not stop `ArrayBuffer`/`Wasm.Memory` OOM DoS or `window.name` persistence if an iframe element is reused. | Destroy and recreate the `<iframe>` DOM node on every tool launch; never reuse iframe elements across tools. |
| **9** | **Cross-Origin Isolation (`COOP`/`COEP`/`CORP`)** | `src/proxy.ts` sets none of `COOP`/`COEP`/`CORP`; without them, cross-process Spectre isolation is not guaranteed and multi-threaded WASM cannot use `SharedArrayBuffer`. | Set `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`, and matching `Cross-Origin-Resource-Policy` on Ring 2 sandbox frames & media. |
| **10** | **Direct-URL Sandbox Escape (Critical)** | Opening a raw bundle URL directly in a top-level tab bypasses the parent's `<iframe sandbox>` attribute completely; if served on Studio's origin, grants full Studio session takeover. | Serve bundles **exclusively** from a **cookieless sandbox domain** (`<hash>.sandbox.quicktools.example`) AND send **`Content-Security-Policy: sandbox allow-scripts; default-src 'none'; ...`** as an HTTP response header on the bundle itself. |
| **11** | **Server-Side Network & Upload Abuse** | Browser CSP provides **zero** server protection for thumbnail processing (`sharp`/libvips), Zip Slip / Zip Bombs, or CI validation runners. | Process uploads and CI scans inside egress-blocked isolated workers (gVisor/Firecracker/Docker `--internal`) blocking `169.254.169.254` & RFC1918 networks. |
| **12** | **Tool-to-Tool Isolation** | Shared renderer process risks CPU/GPU/RAM starvation and side-channel contention across tools. | Per-tool/per-version subdomains or `Origin-Agent-Cluster: ?1`, strict teardown on switch, no concurrent untrusted iframes in one tab. |
| **13** | **Tenant Isolation & Private Media Leaks** | Browser sandboxing gives **zero** backend tenant isolation; serving `PRIVATE`/`RESTRICTED` thumbnails from a public bucket leaks confidential internal tool screenshots. | Scope private/restricted media to authenticated signed reads with `Cache-Control: private, no-store` + tenant-scoped DB/search queries. |
| **14** | **Package Integrity** | DB `package_sha256` alone does not prevent at-rest bucket tampering. | Enforce WORM/Object Lock on `tool-packages-approved` + SRI / cryptographic digest verification before loading bundle into sandbox. |
| **15** | **Malicious Updates (Rug-Pulls)** | Neither `sandbox` nor `connect-src 'none'` stops a compromised creator account from shipping a trojanized `v2.0` that silently corrupts outputs. | Immutable content-addressed versions, zero inherited verification badges across versions, creator 2FA/WebAuthn, and enterprise version pinning. |

---

## 3. Mandatory Verification Requirements (Before Any Ring 2 Go-Live)

1. **Extended Negative-Canary Egress Test (`V-05`):** Actively inject `fetch`, `XHR`, `sendBeacon`, `WebSocket`, `<img>`, `<link rel="dns-prefetch">`, `location.href`, `<form>`, `window.open()`, and `RTCPeerConnection` STUN/ICE probes; harness **must fail loudly** if any egress occurs.
2. **Direct-URL Sandbox Bypass Test:** Open a raw Ring 2 bundle URL directly in a top-level tab and assert HTTP `CSP: sandbox allow-scripts; default-src 'none'` + cookieless origin prevent Studio session access.
3. **Origin & Header Isolation Audit:** Assert `origin(Ring2Sandbox) !== origin(Ring2Studio) !== origin(Ring1Vault)` + `COOP`/`COEP`/`CORP` + `X-DNS-Prefetch-Control: off`.
4. **Visibility & Media AuthZ Matrix:** Automated IDOR tests proving `PRIVATE`/`RESTRICTED` tools **and their thumbnails** return `403/404` to unauthorized callers and are excluded from public discovery.
5. **Upload Abuse & Quarantine Test:** Reject Zip Slip, Zip Bombs, polyglot/SVG thumbnails, and confirm unapproved packages cannot execute.
6. **DB Immutability & Version Isolation Test:** Assert DB rejects mutations to `published_at`/`package_sha256`/`audit_events`, rejects duplicate `(tool_id, semver)`, and verifies `v2.0` starts unverified even when `v1.0` is `T4`.
7. **Ring 1 Isolation Proof:** CI asserts Ring 1 Docker image contains `0` Ring 2 routes, `0` DB/auth deps in its CycloneDX SBOM, and passes Docker `--internal` air-gap smoke (`V-06`).
