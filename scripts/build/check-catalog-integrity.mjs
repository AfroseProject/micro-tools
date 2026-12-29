import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TOOLS_DIR = path.join(ROOT, 'src', 'config', 'tools');
const DECLARATIVE_DIR = path.join(ROOT, 'src', 'components', 'workspace', 'engines', 'declarative');
const MATH_DIR = path.join(ROOT, 'src', 'lib', 'math');

const VALID_VERTICALS = new Set([
  'education',
  'hospital',
  'business',
  'legal',
  'developer',
  'finance',
]);
const KEBAB_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EXTERNAL_CDN_PATTERNS = [
  /https?:\/\/[^'"\s]*fonts\.googleapis\.com/i,
  /https?:\/\/[^'"\s]*fonts\.gstatic\.com/i,
  /https?:\/\/[^'"\s]*cdn\.jsdelivr\.net/i,
  /https?:\/\/[^'"\s]*unpkg\.com/i,
  /https?:\/\/[^'"\s]*cdnjs\.cloudflare\.com/i,
  /https?:\/\/[^'"\s]*esm\.sh/i,
];

function collectFiles(dir, exts) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results.sort();
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

function parseToolsFromFile(filePath) {
  const src = fs.readFileSync(filePath, 'utf8');
  const clean = stripComments(src);
  const tools = [];
  // Match object literals containing id, slug, verticals, and batch
  const entryRegex = /\{[^{}]*\bid\s*:\s*(\d+)[^{}]*\bslug\s*:\s*['"]([^'"]+)['"][^{}]*\}/g;
  for (const match of clean.matchAll(entryRegex)) {
    const block = match[0];
    const id = Number(match[1]);
    const slug = match[2];

    const batchMatch = block.match(/\bbatch\s*:\s*(\d+)/);
    const batch = batchMatch ? Number(batchMatch[1]) : NaN;

    const vertMatch = block.match(/\bverticals\s*:\s*\[([^\]]*)\]/);
    const verticals = vertMatch
      ? Array.from(vertMatch[1].matchAll(/['"]([^'"]+)['"]/g)).map((m) => m[1])
      : [];

    tools.push({
      id,
      slug,
      batch,
      verticals,
      file: path.relative(ROOT, filePath),
    });
  }
  return tools;
}

const errors = [];
const toolFiles = collectFiles(TOOLS_DIR, ['.ts']).filter((f) => {
  const base = path.basename(f);
  return base !== 'index.ts' && base !== 'types.ts';
});

const allTools = [];
for (const file of toolFiles) {
  allTools.push(...parseToolsFromFile(file));
}

if (allTools.length === 0) {
  errors.push('No tools discovered under src/config/tools/.');
}
if (allTools.length > 1000) {
  errors.push(`Catalog exceeds 1,000-tool ceiling: found ${allTools.length}.`);
}

const seenIds = new Map();
const seenSlugs = new Map();
const batchCounts = new Map();
const verticalCounts = new Map(Array.from(VALID_VERTICALS, (v) => [v, 0]));

for (const tool of allTools) {
  if (!Number.isInteger(tool.id) || tool.id < 1) {
    errors.push(`Invalid id "${tool.id}" on ${tool.slug} (${tool.file})`);
  } else if (seenIds.has(tool.id)) {
    errors.push(`Duplicate id ${tool.id}: "${seenIds.get(tool.id)}" and "${tool.slug}"`);
  } else {
    seenIds.set(tool.id, tool.slug);
  }

  if (!KEBAB_REGEX.test(tool.slug)) {
    errors.push(`Invalid kebab-case slug "${tool.slug}" (${tool.file})`);
  } else if (seenSlugs.has(tool.slug)) {
    errors.push(`Duplicate slug "${tool.slug}" in ${seenSlugs.get(tool.slug)} and ${tool.file}`);
  } else {
    seenSlugs.set(tool.slug, tool.file);
  }

  if (
    !Number.isInteger(tool.batch) ||
    tool.batch < 100 ||
    tool.batch > 1000 ||
    tool.batch % 100 !== 0
  ) {
    errors.push(
      `Invalid batch "${tool.batch}" on ${tool.slug} (${tool.file}); must be 100, 200, ..., 1000`
    );
  } else {
    batchCounts.set(tool.batch, (batchCounts.get(tool.batch) ?? 0) + 1);
  }

  if (tool.verticals.length < 1 || tool.verticals.length > 3) {
    errors.push(
      `Invalid verticals count (${tool.verticals.length}) on ${tool.slug} (${tool.file}); expected 1..3`
    );
  }
  const uniqueVerts = new Set(tool.verticals);
  if (uniqueVerts.size !== tool.verticals.length) {
    errors.push(`Duplicate verticals on ${tool.slug} (${tool.file})`);
  }
  for (const v of tool.verticals) {
    if (!VALID_VERTICALS.has(v)) {
      errors.push(`Unknown vertical "${v}" on ${tool.slug} (${tool.file})`);
    } else {
      verticalCounts.set(v, (verticalCounts.get(v) ?? 0) + 1);
    }
  }
}

// Security scan: zero eval(), zero new Function(), zero external CDN URLs
const securityScanFiles = [
  ...collectFiles(TOOLS_DIR, ['.ts', '.tsx']),
  ...collectFiles(DECLARATIVE_DIR, ['.ts', '.tsx']),
  ...collectFiles(MATH_DIR, ['.ts', '.tsx']),
];

let evalHits = 0;
let newFuncHits = 0;
let cdnHits = 0;

for (const file of securityScanFiles) {
  const rel = path.relative(ROOT, file);
  const code = stripComments(fs.readFileSync(file, 'utf8'));

  if (/\beval\s*\(/.test(code)) {
    evalHits++;
    errors.push(`CSP violation: eval() found in ${rel}`);
  }
  if (/\bnew\s+Function\s*\(/.test(code)) {
    newFuncHits++;
    errors.push(`CSP violation: new Function() found in ${rel}`);
  }
  for (const cdnRe of EXTERNAL_CDN_PATTERNS) {
    if (cdnRe.test(code)) {
      cdnHits++;
      errors.push(`Zero-egress violation: external CDN URL matched ${cdnRe} in ${rel}`);
    }
  }
}

const batchSummary = Array.from(batchCounts.entries())
  .sort((a, b) => a[0] - b[0])
  .map(([batch, count]) => `${batch}=${count}`)
  .join(', ');

const verticalSummary = Array.from(verticalCounts.entries())
  .map(([v, count]) => `${v}=${count}`)
  .join(', ');

console.log(
  `[QuickTools Scale Gate] Total tools: ${allTools.length} / 1,000 | Batches: ${batchSummary || 'none'}`
);
console.log(`[QuickTools Scale Gate] Verticals: ${verticalSummary}`);
console.log(
  `[QuickTools Scale Gate] Security scan (${securityScanFiles.length} files): eval=${evalHits}, newFunction=${newFuncHits}, externalCdn=${cdnHits}`
);

if (errors.length > 0) {
  console.error(`\n[QuickTools Scale Gate] FAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log('[QuickTools Scale Gate] PASS');
