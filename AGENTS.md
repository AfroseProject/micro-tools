<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

---

## QuickTools Vault — 100 → 1,000 Incremental Batch Scaling Workflow

### 1. Adding New +100 Tool Batches (`Batch 200` .. `Batch 1000`)
- **Do NOT modify the 6 Batch 100 config files** (`src/config/tools/{image-media,pdf-documents,developer-code,crypto-security,financial,text-seo}.ts`).
- Create each new +100 batch shard under `src/config/tools/batches/batch-0200.ts` ... `batch-1000.ts`, exporting `BATCH_0X00_TOOLS: MicroTool[]` and `BATCH_0X00_SPECS: Record<string, DeclarativeToolSpec>`.
- Register the new shard inside `src/config/tools/batches/index.ts` (`BATCH_TOOLS` and `DECLARATIVE_SPECS`). `src/config/tools/index.ts` automatically merges `BATCH_TOOLS` into `TOOLS`, `TOOL_MAP`, `getToolsByVertical()`, `getVerticalCounts()`, and `getToolsByBatch()`.
- Every tool MUST define sequential `id`, unique kebab-case `slug`, valid `category`, `1–3` valid `verticals` (`education | hospital | business | legal | developer | finance`), and `batch` (`100`, `200`, ..., `1000`).

### 2. Choosing Declarative vs. Custom Engines
- **Use the 4 CSP-safe declarative engines** (`src/components/workspace/engines/declarative/`) for standard utilities (zero bundle bloat, automatic `#qt=` Share State & `ShareCardModal` KPI support):
  - `engineKind: 'formula'` (`FormulaToolSpec`) — calculators & clinical/financial equations evaluated via `src/lib/math/safe-expression.ts` (strictly ZERO `eval()` or `new Function()`).
  - `engineKind: 'converter'` (`ConverterToolSpec`) — linear and offset unit converters (including temperature/clinical offsets).
  - `engineKind: 'text-transform'` (`TextTransformToolSpec`) — `template`, `citation`, `line-ops`, and `checklist` utilities.
  - `engineKind: 'pdf-template'` (`PdfTemplateToolSpec`) — sectioned A4 PDF document builders powered locally by `pdf-lib`.
- **Reserve `engineKind: 'custom'`** (the default for Batch 100) for heavy interactive canvas, media, cryptography, or custom PDF manipulation tools.

### 3. Security & Zero-Egress Guardrails
- Strictly ZERO `eval()`, ZERO `new Function()`, ZERO external CDNs/fonts/analytics, and ZERO runtime external fetches.
- Preserve per-request CSP nonces in `src/proxy.ts` and `src/app/layout.tsx`.
- Keep `public/sw.js` LRU route cache cap (`MAX_CACHED_ROUTES = 150`) intact when adding new routes.

### 4. Mandatory Release Verification Gate
Run all checks before every batch push (use `npm.cmd` / `npx.cmd` in Windows PowerShell):
1. `npm.cmd run check:catalog` (runs automatically in `prebuild`)
2. `npm.cmd run lint`
3. `npx.cmd tsc --noEmit`
4. `npm.cmd run test:unit`
5. `npm.cmd run audit:cve`
6. `npm.cmd run sbom`
7. `npm.cmd run build`
8. `npm.cmd run test:egress` *(or set `QT_AUDIT_BATCH=200` + `npm.cmd run test:egress:batch` for fast per-batch validation, followed by full sweep before release)*
9. `npm.cmd run test:e2e`
