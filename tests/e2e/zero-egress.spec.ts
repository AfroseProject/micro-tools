import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_ORIGINS = new Set(['http://127.0.0.1:3000', 'http://localhost:3000']);

function collectToolFiles(dir: string): string[] {
  const out: string[] = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectToolFiles(full));
    } else if (entry.name.endsWith('.ts') && entry.name !== 'index.ts' && entry.name !== 'types.ts') {
      out.push(full);
    }
  }
  return out.sort();
}

function getAuditToolSlugs(targetBatch: number | null): string[] {
  const toolsDir = path.join(process.cwd(), 'src', 'config', 'tools');
  const files = collectToolFiles(toolsDir);
  const slugs: string[] = [];

  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const entryRegex = /\{[^{}]*\bslug\s*:\s*['"]([^'"]+)['"][^{}]*\}/g;
    for (const m of src.matchAll(entryRegex)) {
      const slug = m[1];
      const batchMatch = m[0].match(/\bbatch\s*:\s*(\d+)/);
      const batch = batchMatch ? Number(batchMatch[1]) : 100;
      if (targetBatch === null || batch === targetBatch) {
        slugs.push(slug);
      }
    }
  }
  return slugs;
}

const VERTICAL_SLUGS = [
  'education',
  'hospital',
  'business',
  'legal',
  'developer',
  'finance',
] as const;

test('AS-QT-07 (QT-G5): All tool routes + 6 industry vertical routes enforce CSP and emit zero external-origin requests', async ({
  browser,
}) => {
  const rawBatch = process.env.QT_AUDIT_BATCH?.trim();
  const targetBatch = rawBatch ? Number(rawBatch) : null;
  if (rawBatch && (!Number.isInteger(targetBatch) || targetBatch! < 100)) {
    throw new Error(`Invalid QT_AUDIT_BATCH="${rawBatch}"`);
  }

  const outDir = path.join(process.cwd(), 'security');
  fs.mkdirSync(outDir, { recursive: true });
  const harPath = path.join(outDir, 'zero-egress-audit.har');
  const reportPath = path.join(outDir, 'zero-egress-report.json');

  const slugs = getAuditToolSlugs(targetBatch);
  if (targetBatch === null) {
    expect(slugs.length).toBeGreaterThanOrEqual(100);
  } else {
    expect(slugs.length, `No tools found for QT_AUDIT_BATCH=${targetBatch}`).toBeGreaterThan(0);
  }

  const context = await browser.newContext({
    recordHar: { path: harPath, mode: 'minimal' },
  });
  const page = await context.newPage();

  const externalRequests: Array<{ route: string; url: string; method: string }> = [];
  const pageErrors: Array<{ route: string; message: string }> = [];
  const missingCspRoutes: string[] = [];

  let activeRoute = '/';

  page.on('request', (req) => {
    const url = req.url();
    if (url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('about:')) {
      return;
    }
    try {
      const origin = new URL(url).origin;
      if (!ALLOWED_ORIGINS.has(origin)) {
        externalRequests.push({ route: activeRoute, url, method: req.method() });
      }
    } catch {
      // Ignore non-standard internal schemes
    }
  });

  page.on('pageerror', (err) => {
    pageErrors.push({ route: activeRoute, message: err.message });
  });

  const verticalRoutes = VERTICAL_SLUGS.map((v) => `/categories/${v}`);
  const routes = ['/', ...verticalRoutes, ...slugs.map((s) => `/tools/${s}`)];

  for (const route of routes) {
    activeRoute = route;
    const response = await page.goto(route, { waitUntil: 'networkidle' });
    expect(response?.status(), `Non-200 status on ${route}`).toBe(200);

    const csp = response?.headers()['content-security-policy'] || '';
    if (!csp.includes("connect-src 'self'")) {
      missingCspRoutes.push(route);
    }
  }

  await context.close();

  const report = {
    auditId: 'AS-QT-07 / QT-G5',
    generatedAt: new Date().toISOString(),
    batchScope: targetBatch ?? 'all',
    routesAudited: routes.length,
    verticalRoutesAudited: verticalRoutes.length,
    toolRoutesAudited: slugs.length,
    externalRequestCount: externalRequests.length,
    externalRequests,
    missingCspCount: missingCspRoutes.length,
    missingCspRoutes,
    pageErrorCount: pageErrors.length,
    pageErrors,
    verdict:
      externalRequests.length === 0 &&
      missingCspRoutes.length === 0 &&
      pageErrors.length === 0
        ? 'PASS'
        : 'FAIL',
  };

  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');

  expect(externalRequests, 'Detected external-origin network requests').toEqual([]);
  expect(missingCspRoutes, 'Detected routes missing strict connect-src CSP').toEqual([]);
  expect(pageErrors, 'Detected runtime page errors').toEqual([]);
});
