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

test('TASK-003 Smoke: All /tools/[slug] routes return HTTP 200, mount workspace, emit 0 errors and 0 external egress', async ({
  page,
}) => {
  const rawBatch = process.env.QT_AUDIT_BATCH?.trim();
  const targetBatch = rawBatch ? Number(rawBatch) : null;
  if (rawBatch && (!Number.isInteger(targetBatch) || targetBatch! < 100)) {
    throw new Error(`Invalid QT_AUDIT_BATCH="${rawBatch}"`);
  }

  const slugs = getAuditToolSlugs(targetBatch);
  if (targetBatch === null) {
    expect(slugs.length).toBeGreaterThanOrEqual(100);
  } else {
    expect(slugs.length, `No tools found for QT_AUDIT_BATCH=${targetBatch}`).toBeGreaterThan(0);
  }

  const pageErrors: Array<{ route: string; message: string }> = [];
  const consoleErrors: Array<{ route: string; message: string }> = [];
  const externalRequests: Array<{ route: string; url: string; method: string }> = [];

  let activeRoute = '/';

  page.on('pageerror', (err) => {
    pageErrors.push({ route: activeRoute, message: err.message });
  });

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({ route: activeRoute, message: msg.text() });
    }
  });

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

  for (const slug of slugs) {
    activeRoute = `/tools/${slug}`;
    const response = await page.goto(activeRoute, { waitUntil: 'networkidle' });
    expect(response?.status(), `Non-200 HTTP status on ${activeRoute}`).toBe(200);

    const workspace = page.locator('#qt-workspace');
    await expect(workspace, `Missing visible #qt-workspace on ${activeRoute}`).toBeVisible();
  }

  expect(pageErrors, 'Uncaught pageerror exceptions detected').toEqual([]);
  expect(consoleErrors, 'console.error logs detected').toEqual([]);
  expect(externalRequests, 'Unexpected external-origin requests detected').toEqual([]);
});
