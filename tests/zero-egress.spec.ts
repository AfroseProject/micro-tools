import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const ALLOWED_ORIGINS = new Set(['http://127.0.0.1:3000', 'http://localhost:3000']);

function getAllToolSlugs(): string[] {
  const toolsFile = path.join(process.cwd(), 'src', 'config', 'tools.ts');
  const src = fs.readFileSync(toolsFile, 'utf8');
  const matches = Array.from(src.matchAll(/slug:\s*['"]([^'"]+)['"]/g));
  return matches.map((m) => m[1]);
}

test('AS-QT-07 (QT-G5): All 100 tool routes enforce CSP and emit zero external-origin requests', async ({
  browser,
}) => {
  const outDir = path.join(process.cwd(), 'security');
  fs.mkdirSync(outDir, { recursive: true });
  const harPath = path.join(outDir, 'zero-egress-audit.har');
  const reportPath = path.join(outDir, 'zero-egress-report.json');

  const slugs = getAllToolSlugs();
  expect(slugs.length).toBeGreaterThanOrEqual(100);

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

  const routes = ['/', ...slugs.map((s) => `/tools/${s}`)];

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
    routesAudited: routes.length,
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