# Visual_Blueprint — Visual Architecture & Transformation Map

> **SYNCHRONIZED VISUAL REFERENCE**
>
> **Blueprint Version:** `v2.8.0` | **Synchronized With:** [`Blueprint_Current.md`](../archive/blueprint-current.md) | **Baseline Reference:** [`Blueprint_Old.md`](../../Blueprint_Old.md) (`9ff314a`)
>
> This document renders the entire **QuickTools Vault (`QT-v2` / `micro-tools`)** workspace at a glance. All diagrams must be updated whenever material architectural, structural, or workflow changes occur in `Blueprint_Current.md`.

---

## 1. Original vs. Current Architecture

At `v2.3.0` (`CHG-013`), the runtime Next.js application preserves its zero-egress security perimeter while evolving into a **domain-grouped, 6-dispatcher, per-tool `next/dynamic` code-split architecture (`128` client JS chunks)** governed by the **AI Engineering Control Plane** (`.eng-os/*`, `scripts/governance/eng-os.mjs`, enhanced `AGENTS.md` L1–L5 charter).

```mermaid
flowchart TB
    subgraph ORIGINAL["Original Baseline Architecture (Commit 9ff314a)"]
        direction TB
        O_REQ["Browser Request"] --> O_PROXY["src/proxy.ts (Per-Request CSP Nonce + Security Headers)"]
        O_PROXY --> O_APP["Next.js 16 App Router (/, /tools/[slug], /privacy, /terms, /licenses)"]
        O_APP --> O_SHELL["UI Shell (Navbar, CommandPalette, AgenticChat, ToolActionBar, ToolKpiBar)"]
        O_SHELL --> O_WS["ToolWorkspace (next/dynamic ssr:false + #qt= Hydrator)"]
        O_WS --> O_ENG["9 Monolithic Category Engines + pdfHelpers.ts"]
        O_ENG --> O_LOCAL["Browser Runtime (Canvas, Web Crypto, localStorage, SW v2, Local PDF Worker)"]
    end

    subgraph CURRENT["Current Architecture (v2.3.0 — Modular Per-Tool Code-Split + AI Engineering OS)"]
        direction TB
        C_GOV["Governance & Blueprints (AGENTS.md L1-L5, Blueprint_Old/Current, Visual_Blueprint)"]
        C_CP["AI Engineering Control Plane (.eng-os/* Registries + scripts/governance/eng-os.mjs CLI)"]
        C_REQ["Browser Request"] --> C_PROXY["src/proxy.ts (Per-Request CSP Nonce + Security Headers)"]
        C_PROXY --> C_APP["Next.js 16 App Router (/, /tools/[slug], /(legal)/{privacy,terms,licenses})"]
        C_APP --> C_SHELL["UI Shell (layout/, discovery/WorkflowFinder + CommandPalette, sharing/, workspace/)"]
        C_SHELL --> C_WS["ToolWorkspace (next/dynamic ssr:false + #qt= Hydrator)"]
        C_WS --> C_ENG["6 Unified Domain Dispatchers -> 100 Per-Slug next/dynamic Tools (128 Client Chunks)"]
        C_ENG --> C_LOCAL["Browser Runtime (Canvas, Web Crypto, localStorage, SW v2, Local PDF Worker)"]
        C_GOV --> C_CP
        C_CP -. "Governs, Indexes & Verifies" .-> C_APP
    end

    ORIGINAL -->|"CHG-000 to CHG-013: Blueprints, Control Plane, Domain Layout & Per-Tool Splitting"| CURRENT
```

---

## 2. Before-and-After Workspace Structure

```mermaid
flowchart LR
    subgraph BEFORE["Before Transformation (Baseline 9ff314a)"]
        B_ROOT["micro-tools/"]
        B_ROOT --> B_CFG["config/scale-gates.json"]
        B_ROOT --> B_PUB["public/ (sw.js, icons, vendor/pdfjs, 5 unused SVGs)"]
        B_ROOT --> B_SCR["scripts/ (sync-pdfjs, check-gates, generate-sbom, gen-icons)"]
        B_ROOT --> B_SEC["security/ (sbom.cyclonedx.json, zero-egress-report.json)"]
        B_ROOT --> B_SRC["src/ (proxy.ts, app/, components/, config/, lib/)"]
        B_ROOT --> B_TST["tests/zero-egress.spec.ts"]
        B_ROOT --> B_META["README.md, AGENTS.md, next.config.ts, package.json"]
    end

    subgraph AFTER["Current Structure (v1.3.0 — Domain-Restructured + Modular Catalog)"]
        A_ROOT["micro-tools/"]
        A_ROOT --> A_BP["Blueprint_Old.md, Blueprint_Current.md, Visual_Blueprint.md"]
        A_ROOT --> A_ENGOS[".eng-os/ (OPERATING_MODEL, knowledge-index, agents, backlog, state, audit-log, reports/)"]
        A_ROOT --> A_CFG["config/scale-gates.json"]
        A_ROOT --> A_PUB["public/ (sw.js, icons, vendor/pdfjs — 5 starter SVGs removed)"]
        A_ROOT --> A_SCR["scripts/ (build/, governance/, security/)"]
        A_ROOT --> A_SEC["security/ (sbom.cyclonedx.json, zero-egress-report.json)"]
        A_ROOT --> A_SRC["src/ (proxy.ts, app/(legal)/, config/{site-config.ts, tools/*}, lib/{analytics,pdf,preferences,sharing}, components/{layout,discovery,sharing,workspace/engines/*})"]
        A_ROOT --> A_TST["tests/ (unit/*.test.ts + e2e/{zero-egress,tools-smoke}.spec.ts)"]
        A_ROOT --> A_META["AGENTS.md (L1-L5), package.json, README.md, next.config.ts"]
    end

    BEFORE -->|"CHG-000 to CHG-018"| AFTER
```

---

## 3. Component & Module Relationship Diagram

```mermaid
flowchart TD
    LAYOUT["src/app/layout.tsx"] --> HOME["src/app/page.tsx (Home Catalog)"]
    LAYOUT --> TOOLPAGE["src/app/tools/[slug]/page.tsx (SSR + Nonce JSON-LD)"]
    LAYOUT --> LEGAL["src/app/(legal)/{privacy,terms,licenses}"]
    LAYOUT --> FOOTER["components/layout/Footer.tsx"]

    HOME --> NAVBAR["components/layout/Navbar.tsx"]
    TOOLPAGE --> NAVBAR
    NAVBAR --> PALETTE["components/discovery/CommandPalette.tsx (Ctrl+K)"]
    NAVBAR --> CHAT["components/discovery/WorkflowFinder.tsx (<5ms Index)"]
    NAVBAR --> NETPILL["components/layout/NetworkStatusPill.tsx (SW + Offline)"]

    TOOLPAGE --> ACTIONBAR["components/workspace/ToolActionBar.tsx"]
    TOOLPAGE --> WORKSPACE["components/workspace/ToolWorkspace.tsx"]
    TOOLPAGE --> KPIBAR["components/workspace/ToolKpiBar.tsx"]

    ACTIONBAR --> QRMODAL["components/sharing/OfflineQrModal.tsx"]
    ACTIONBAR --> CARDMODAL["components/sharing/ShareCardModal.tsx"]
    ACTIONBAR --> SHAREBTN["components/sharing/ShareButton.tsx"]

    WORKSPACE -->|"next/dynamic ssr:false"| ENG_IMG["ImageMediaEngine (#1-20 lazy tools)"]
    WORKSPACE -->|"next/dynamic ssr:false"| ENG_PDF["PdfDocumentsEngine (#21-35 lazy tools)"]
    WORKSPACE -->|"next/dynamic ssr:false"| ENG_DEV["DeveloperCodeEngine (#36-60 lazy tools)"]
    WORKSPACE -->|"next/dynamic ssr:false"| ENG_CRY["CryptoSecurityEngine (#61-70 lazy tools)"]
    WORKSPACE -->|"next/dynamic ssr:false"| ENG_FIN["FinancialEngine (#71-85 lazy tools)"]
    WORKSPACE -->|"next/dynamic ssr:false"| ENG_TXT["TextSeoEngine (#86-100 lazy tools)"]
    WORKSPACE -. "Reserved #101+" .-> CUSTOM["CUSTOM_TOOL_LOADERS (Empty)"]

    ENG_PDF --> PDFHELP["lib/pdf/pdf-helpers.ts (isEvalSupported: false)"]

    TOOLS_CFG["config/tools/* (6 Modules, 100 Tools)"] --> HOME
    TOOLS_CFG --> TOOLPAGE
    TOOLS_CFG --> PALETTE
    TOOLS_CFG --> CHAT

    LIB_PREFS["lib/preferences/tool-preferences.ts"] --> HOME
    LIB_PREFS --> PALETTE
    LIB_PREFS --> ACTIONBAR
    LIB_PREFS --> KPIBAR

    LIB_KPI["lib/analytics/tool-analytics.ts"] --> HOME
    LIB_KPI --> WORKSPACE
    LIB_KPI --> ACTIONBAR
    LIB_KPI --> KPIBAR

    LIB_URL["lib/sharing/url-state.ts"] --> WORKSPACE
    LIB_URL --> ACTIONBAR
    LIB_URL --> QRMODAL

    LIB_CARD["lib/sharing/share-card.ts"] --> CARDMODAL
```

---

## 4. Feature & Functionality Map

```mermaid
flowchart LR
    ROOT["QuickTools Vault (QT-v2)"]

    ROOT --> CATS["100 Client-Side Tools (6 Categories)"]
    CATS --> C1["1. Image, Media & Graphics (20: #001-#020)"]
    CATS --> C2["2. PDF & Document Processing (15: #021-#035)"]
    CATS --> C3["3. Developer, API & Code (25: #036-#060)"]
    CATS --> C4["4. Cryptography & Security (10: #061-#070)"]
    CATS --> C5["5. Financial & Calculators (15: #071-#085)"]
    CATS --> C6["6. Text, Writing & SEO (15: #086-#100)"]

    ROOT --> DISC["Local Discovery & Navigation"]
    DISC --> D1["Paginated Grid (24/batch) + Category Filters"]
    DISC --> D2["Magic Paste & Drag-and-Drop Auto-Router"]
    DISC --> D3["Ctrl+K Command Palette (Top 12)"]
    DISC --> D4["Local Workflow Finder (<5ms Synonym Index)"]
    DISC --> D5["Pinned Favorites & Recents (Max 8)"]

    ROOT --> COLLAB["Zero-Server Sharing & Export"]
    COLLAB --> S1["#qt= Base64URL Live State Link (<=12 KB)"]
    COLLAB --> S2["Offline QR Transfer Modal (<=1,800 chars)"]
    COLLAB --> S3["1200x630 Canvas PNG Result Card"]
    COLLAB --> S4["Clean URL Copy / Web Share API"]

    ROOT --> SEC["Security, Offline & Compliance"]
    SEC --> P1["src/proxy.ts Per-Request CSP Nonce"]
    SEC --> P2["PWA Service Worker (Airplane Mode)"]
    SEC --> P3["Local-Only PDF Worker & Speech APIs"]
    SEC --> P4["Playwright HAR Audit, CycloneDX SBOM, CVE Gate"]
    SEC --> P5["Legal Pages (/privacy, /terms, /licenses)"]
```

---

## 5. Workflow & Process Flowcharts

### 5.1 Request, CSP Nonce Enforcement & Dynamic Engine Loading
```mermaid
sequenceDiagram
    actor User
    participant SW as Service Worker (public/sw.js)
    participant Proxy as Next.js 16 Proxy (src/proxy.ts)
    participant Page as ToolPage SSR (/tools/[slug])
    participant WS as ToolWorkspace (Client)
    participant Chunk as Dynamic Engine Chunk

    User->>SW: Navigate to /tools/pdf-merger
    SW->>Proxy: Network-First Fetch (strips #qt= hash for cache key)
    Proxy->>Proxy: Generate Base64 UUID Nonce
    Proxy->>Page: Forward x-nonce header + CSP policy
    Page->>Page: Read x-nonce via headers(), emit JSON-LD script
    Page-->>SW: HTML + Strict CSP (connect-src 'self' blob: data:)
    SW-->>User: Render Page + Cache Pathname
    WS->>Chunk: next/dynamic import (ssr: false)
    Chunk-->>WS: Mount Tool UI inside #qt-workspace
    WS->>WS: Record view/use KPIs locally in localStorage
```

### 5.2 Magic Paste & Drag-and-Drop Auto-Routing
```mermaid
flowchart LR
    IN["User Pastes Text or Drops File on Home"] --> TYPE{"Input Type?"}
    TYPE -->|"Text"| REGEX["detectMagicText() Regex & Syntax Classifier"]
    TYPE -->|"File"| MIME["detectMagicFile() MIME & Extension Classifier"]
    REGEX --> MATCH["Matched Tool Slug (JWT, JSON, SQL, cURL, Cron, URL, etc.)"]
    MIME --> FMATCH["Matched Tool Slug (PDF, SVG, WEBP, Image, CSV, SHA)"]
    MATCH --> STORE["Save payload to sessionStorage (qt_magic_payload_v1, 5m TTL)"]
    STORE --> ROUTE["router.push(/tools/[slug])"]
    FMATCH --> ROUTE
    ROUTE --> BANNER["ToolActionBar displays Magic Paste Ready Banner"]
```

### 5.3 Zero-Server `#qt=` Workflow State Sharing & Hydration
```mermaid
sequenceDiagram
    actor Sender
    participant Bar as ToolActionBar
    participant URL as lib/urlState.ts
    participant WS as ToolWorkspace (Recipient)
    participant DOM as #qt-workspace Inputs

    Sender->>Bar: Click "Share State" or "QR State"
    Bar->>URL: buildSharedStateUrl(slug)
    URL->>DOM: Query input, textarea, select (exclude password/file/readOnly)
    URL->>URL: JSON -> Base64URL (<=12 KB) -> #qt=<encoded>
    URL-->>Sender: Copy Private Hash URL (0 bytes sent to server)

    Note over WS,DOM: Recipient opens URL with #qt=<encoded>
    WS->>URL: parseSharedStateFromHash(slug)
    WS->>DOM: MutationObserver waits for lazy engine mount (60ms settle)
    WS->>URL: applySharedStateToWorkspace(container, payload)
    URL->>DOM: Apply declarative v2 adapter OR standards-compliant v1 semantic-key fallback (zero _valueTracker)
    WS-->>DOM: Display "Loaded N shared field(s) locally" banner
```

---

## 6. Data Flow & Local Integration Diagram

```mermaid
flowchart LR
    USER["User Input (Text / Local Files / Camera / Mic)"] --> WORKSPACE["#qt-workspace (In-Memory Browser Sandbox)"]

    WORKSPACE -->|"Canvas / pdf-lib / pdfjs / SubtleCrypto"| OUT["Local Blob Download / Clipboard / Print"]
    WORKSPACE -->|"Zero External Egress (Blocked by CSP)"| BLOCKED["External Origins (DENIED by connect-src 'self')"]

    subgraph BROWSER_STORE["Client-Only Persistence (Same Device)"]
        LS_PREFS["localStorage: qt_favorite_tools_v1, qt_recent_tools_v1"]
        LS_KPI["localStorage: qt_tool_kpis_v1"]
        LS_SUB["localStorage: Subscription Tracker (#84)"]
        SS_MAGIC["sessionStorage: qt_magic_payload_v1 (5m TTL)"]
        SW_CACHE["CacheStorage: quicktools-vault-offline-v2"]
    end

    WORKSPACE <-->|"qt:prefs-updated"| LS_PREFS
    WORKSPACE <-->|"qt:analytics-updated"| LS_KPI
    WORKSPACE <--> LS_SUB
    WORKSPACE <--> SS_MAGIC
    SW_CACHE <-->|"Offline Assets & /vendor/pdfjs/pdf.worker.min.mjs"| WORKSPACE
```

---

## 7. Dependencies & Interaction Map

```mermaid
flowchart TD
    subgraph CORE["Framework & UI Core"]
        NEXT["next 16.4.6 + react 19.3.0"]
        TW["tailwindcss 4.3.5 + clsx + tailwind-merge"]
        ICONS["lucide-react 1.59.0"]
    end

    subgraph PDF_DEPS["PDF & Document Libraries"]
        PDFLIB["pdf-lib 1.17.1"]
        PDFJS["pdfjs-dist 6.5.438 (Local Worker)"]
        PDFENC["@pdfsmaller/pdf-encrypt & pdf-decrypt"]
        PAPA["papaparse 5.7.1"]
        ZIP["jszip 3.10.2"]
        MARKED["marked 18.2.1"]
    end

    subgraph DEV_SEC_DEPS["Dev, Crypto & Media Libraries"]
        DIFF["diff 9.0.0"]
        YAML["js-yaml 5.5.0"]
        CRON["cronstrue 3.44.0"]
        BCRYPT["bcryptjs 3.0.3"]
        QR["qrcode 1.5.4 + jsbarcode 3.12.3"]
        WEBAPI["Native Browser APIs (Canvas, SubtleCrypto, MediaRecorder, Local Speech)"]
    end

    subgraph QA_DEPS["Verification & Build Gates"]
        PW["@playwright/test 1.65.2 (tests/zero-egress.spec.ts)"]
        GATES["scripts/check-scale-gates.mjs + config/scale-gates.json"]
        SBOM["scripts/generate-sbom.mjs -> security/sbom.cyclonedx.json"]
    end

    PDF_DEPS -->|"Powers #21-#35 & Export"| NEXT
    DEV_SEC_DEPS -->|"Powers #1-#20, #36-#100 & QR Modal"| NEXT
    TW --> NEXT
    ICONS --> NEXT
    PW -->|"Audits 101 Routes"| NEXT
    GATES -->|"Guards prebuild"| NEXT
    SBOM -->|"Inventories 73 Prod Deps"| NEXT
```

---

## 8. Transformation Map (Retained / Enhanced / Replaced / Removed / New)

```mermaid
flowchart TB
    subgraph NEW_ITEMS["Newly Introduced (CHG-000, CHG-001, CHG-014, CHG-017)"]
        N1["Blueprint_Old.md, Blueprint_Current.md, Visual_Blueprint.md"]
        N2[".eng-os/ Control Plane (Operating Model, Knowledge Index, Agents, Backlog, State, Audit Log)"]
        N3["scripts/governance/eng-os.mjs CLI + .github/workflows/ci.yml (13-step CI & Security Gates)"]
        N4["Dockerfile, docker-compose.yml, security/IT_SECURITY_PACKET.md, tests/e2e/flagship-functional.spec.ts"]
    end

    subgraph RETAINED["Retained Unchanged from Baseline (9ff314a)"]
        R1["src/proxy.ts (CSP Nonce & Zero-Egress)"]
        R2["100 Micro-Tools across 9 Dynamic Engines"]
        R3["Discovery Suite (Magic Paste, Ctrl+K, Workflow Finder)"]
        R4["Zero-Server Sharing (#qt=, Offline QR, Card PNG)"]
        R5["PWA Service Worker v2 & Local PDF Worker"]
        R6["Playwright HAR Audit, SBOM & Scale Gates"]
    end

    subgraph ENHANCED["Enhanced & Restructured (CHG-001 to CHG-011)"]
        E1["AGENTS.md (Preserved Next.js rules + Added L1-L5 Governance Charter) & README.md (Paths synced)"]
        E2["package.json (eng:* + test/test:unit/test:e2e scripts + updated script/test paths)"]
        E3["src/ Domain Layout (app/(legal), config/tools/* 6-category split, lib/*, components/{layout,discovery,sharing,workspace/engines/*})"]
        E4["6/6 Engines Decomposed + Per-Tool next/dynamic Code Splitting (100/100 tools -> 128 client JS chunks — TASK-004 & TASK-012 Verified)"]
    end

    subgraph REPLACED["Replaced (None Yet)"]
        P0["No components replaced yet"]
    end

    subgraph REMOVED["Removed (CHG-002)"]
        D1["5 unused starter SVGs in public/ (file, globe, next, vercel, window)"]
    end

    style NEW_ITEMS fill:#064e3b,stroke:#10b981,color:#ecfdf5
    style RETAINED fill:#1e293b,stroke:#64748b,color:#f1f5f9
    style ENHANCED fill:#172554,stroke:#3b82f6,color:#dbeafe
    style REPLACED fill:#451a03,stroke:#f59e0b,color:#fef3c7
    style REMOVED fill:#450a0a,stroke:#ef4444,color:#fee2e2
```

---

## 9. Development Lifecycle, Build Gates & Implementation Progress

### Build, Audit & Scale Gate Pipeline
```mermaid
flowchart LR
    DEV["npm run dev / prebuild"] --> SYNC["1. sync:pdfjs (Copy pdf.worker.min.mjs)"]
    SYNC --> GATE["2. check:gates (100 tools vs Gate 1: 250 warn / 300 block)"]
    GATE -->|"PASS"| BUILD["3. next build (Turbopack Production Build)"]
    BUILD --> AUDIT["4. tsc --noEmit + eslint + audit:cve + sbom"]
    AUDIT --> HAR["5. test:egress (Playwright HAR across 101 routes)"]
    HAR -->|"0 External Reqs, 0 Page Errors"| REL["Verified Zero-Egress Release"]
```

### Transformation Lifecycle State
```mermaid
stateDiagram-v2
    [*] --> BaselineCaptured: Commit 9ff314a Audited
    BaselineCaptured --> BlueprintsEstablished: CHG-000 (Blueprint_Old, Blueprint_Current, Visual_Blueprint)
    BlueprintsEstablished --> TransformationPlanned: Define Target Redesign / Refactor Scope
    TransformationPlanned --> ExecutingChanges: Implement + Update Blueprint_Current & Visual_Blueprint
    ExecutingChanges --> VerifiedRelease: Pass tsc, lint, audit:cve, check:gates, test:egress
    VerifiedRelease --> TransformationPlanned: Next Transformation Wave
```

### Current Milestone Progress Summary
| Phase | Status | Visual Indicator |
| :--- | :--- | :--- |
| **Phase 0: Baseline Audit & Blueprint Establishment** | **Verified** (`CHG-000`) | `[##########] 100%` |
| **Phase 1–2: AI Engineering OS Foundation & Control Plane CLI** | **Verified** (`CHG-001`) | `[##########] 100%` |
| **Phase 3: Hygiene, Config Split & Automated Test Net** | **Verified** (`CHG-002`–`CHG-004`) | `[##########] 100%` |
| **Phase 4: Modular Engine Refactor, Code Splitting, State & CI** | **Verified** (`TASK-004`, `TASK-005`, `TASK-006`, `TASK-012` Verified) | `[##########] 100%` |
| **Phase 5: Docker Intranet MSP (`TASK-009`) & Flagship E2E** | **In progress** (`TASK-009` Verified; `TASK-008` Proposed; `TASK-007` Deferred) | `[#######...] 70%` |
