import fs from 'node:fs';
import { test, expect } from '@playwright/test';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

const ALLOWED_ORIGINS = new Set(['http://127.0.0.1:3000', 'http://localhost:3000']);

test.describe('TASK-009 Flagship Interactive Functional E2E Suite', () => {
  test('1. Crypto: AES-256-GCM encrypt -> decrypt round-trip with zero external egress', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith('data:') || url.startsWith('blob:')) return;
      try {
        if (!ALLOWED_ORIGINS.has(new URL(url).origin)) externalRequests.push(url);
      } catch {
        // ignore non-URL
      }
    });

    await page.goto('/tools/aes-encryptor-decryptor', { waitUntil: 'domcontentloaded' });
    const ws = page.locator('#qt-workspace');
    await expect(ws).toBeVisible();

    const secretMessage = 'Confidential Board Memo #2026 — Zero Egress Verified!';
    const passphrase = 'correct-horse-battery-staple';

    await ws.locator('input[type="password"]').fill(passphrase);
    await ws.locator('textarea').first().fill(secretMessage);
    await ws.getByRole('button', { name: 'Encrypt Message' }).click();

    const outputBox = ws.locator('textarea[readonly]');
    await expect(outputBox).toBeVisible();
    const ciphertext = await outputBox.inputValue();
    expect(ciphertext.length).toBeGreaterThan(40);
    expect(ciphertext).not.toContain(secretMessage);

    // Switch to Decrypt mode and verify exact plaintext round-trip
    await ws.getByRole('button', { name: 'Decrypt' }).click();
    await ws.locator('input[type="password"]').fill(passphrase);
    await ws.locator('textarea').first().fill(ciphertext);
    await ws.getByRole('button', { name: 'Decrypt Message' }).click();

    await expect(ws.locator('textarea[readonly]')).toHaveValue(secretMessage);
    expect(externalRequests).toEqual([]);
  });

  test('2. Developer: JSON Formatter validates invalid syntax, formats, and minifies', async ({
    page,
  }) => {
    await page.goto('/tools/json-formatter-validator', { waitUntil: 'domcontentloaded' });
    const ws = page.locator('#qt-workspace');
    const editor = ws.locator('textarea').first();
    await expect(editor).toBeVisible();

    // Invalid JSON shows syntax error
    await editor.fill('{"broken": true,}');
    await ws.getByRole('button', { name: 'Format / Validate' }).click();
    await expect(ws.locator('.text-rose-400')).toBeVisible();

    // Valid compact JSON formats with indentation, then minifies back
    await editor.fill('{"vault":"QT-v2","tools":100,"egress":0}');
    await ws.getByRole('button', { name: 'Format / Validate' }).click();
    const formatted = await editor.inputValue();
    expect(formatted).toContain('\n  "vault": "QT-v2"');

    await ws.getByRole('button', { name: 'Minify' }).click();
    await expect(editor).toHaveValue('{"vault":"QT-v2","tools":100,"egress":0}');
  });

  test('3. Financial: Compound Interest calculator updates live metrics from user inputs', async ({
    page,
  }) => {
    await page.goto('/tools/compound-interest-calculator', { waitUntil: 'domcontentloaded' });
    const ws = page.locator('#qt-workspace');
    const inputs = ws.locator('input[type="number"]');
    await expect(inputs).toHaveCount(4);

    // Principal $20,000 | Monthly $1,000 | 0% Return | 5 Years => Exact $80,000 balance & $0 interest
    await inputs.nth(0).fill('20000');
    await inputs.nth(1).fill('1000');
    await inputs.nth(2).fill('0');
    await inputs.nth(3).fill('5');

    await expect(ws).toContainText('$80,000');
    await expect(ws).toContainText('$0');

    // Switch to 10% annual return => Exact $110,343.25 future balance & $30,343.25 interest
    await inputs.nth(2).fill('10');
    await expect(ws).toContainText('$110,343.25');
    await expect(ws).toContainText('$30,343.25');
  });

  test('4. Image/Media: SVG Optimizer strips comments & metadata and reports byte savings', async ({
    page,
  }) => {
    await page.goto('/tools/svg-optimizer-cleaner', { waitUntil: 'domcontentloaded' });
    const ws = page.locator('#qt-workspace');
    const optimizeBtn = ws.getByRole('button', { name: /Optimize & Minify SVG/i });
    await expect(optimizeBtn).toBeVisible();

    await optimizeBtn.click();

    const outArea = ws.locator('textarea[readonly]');
    await expect(outArea).toBeVisible();
    const optimized = await outArea.inputValue();
    expect(optimized).toContain('<rect');
    expect(optimized).toContain('<circle');
    expect(optimized).not.toContain('<!--');
    expect(optimized).not.toContain('<metadata>');
    await expect(ws).toContainText('% saved');
  });

  test('5. PDF: TXT/CSV to PDF generator exports a valid downloadable %PDF binary', async ({
    page,
  }) => {
    await page.goto('/tools/txt-csv-to-pdf-generator', { waitUntil: 'domcontentloaded' });
    const ws = page.locator('#qt-workspace');
    const generateBtn = ws.getByRole('button', { name: /Generate & Download PDF/i });
    await expect(generateBtn).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await generateBtn.click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('converted-csv.pdf');
    const filePath = await download.path();
    expect(filePath).toBeTruthy();

    const bytes = fs.readFileSync(filePath!);
    expect(bytes.length).toBeGreaterThan(500);
    expect(bytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    await expect(ws).toContainText('Exported CSV content to PDF.');
  });

  test('6. PDF Redactor: Permanently destroys canary text layer and metadata (unextractable via pdfjs & raw bytes)', async ({
    page,
  }) => {
    const canary = 'SSN-123-45-6789';

    // Build a real fixture PDF with the canary string in BOTH page text and Info metadata
    const fixtureDoc = await PDFDocument.create();
    fixtureDoc.setTitle(`Confidential ${canary}`);
    fixtureDoc.setAuthor(`HR ${canary}`);
    const font = await fixtureDoc.embedFont(StandardFonts.HelveticaBold);
    const p = fixtureDoc.addPage([600, 400]);
    p.drawText(`Employee Record: ${canary}`, {
      x: 50,
      y: 340,
      size: 18,
      font,
      color: rgb(0, 0, 0),
    });
    const fixtureBytes = await fixtureDoc.save();

    await page.goto('/tools/pdf-redactor', { waitUntil: 'domcontentloaded' });
    const ws = page.locator('#qt-workspace');
    await expect(ws).toBeVisible();

    await ws.locator('input[type="file"]').setInputFiles({
      name: 'canary-hr.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(fixtureBytes),
    });

    await expect(ws).toContainText('canary-hr.pdf (1 page)');

    // Trigger destructive pixel-flattened redaction over the default top region (covers y=340 on 400pt page)
    const downloadPromise = page.waitForEvent('download');
    await ws.getByRole('button', { name: /Burn Permanent Redactions & Download PDF/i }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('redacted-canary-hr.pdf');
    const outPath = await download.path();
    expect(outPath).toBeTruthy();

    const outBytes = fs.readFileSync(outPath!);
    expect(outBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');

    // Assertion 1: Raw byte/string inspection confirms metadata & text streams do NOT contain canary
    expect(outBytes.toString('latin1')).not.toContain(canary);

    // Assertion 2: pdfjs-dist text extraction on the exported PDF yields zero canary text
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const loadingTask = pdfjs.getDocument({
      data: new Uint8Array(outBytes),
      useWorkerFetch: false,
    });
    const parsedDoc = await loadingTask.promise;
    let extractedViaPdfJs = '';
    for (let i = 1; i <= parsedDoc.numPages; i++) {
      const pg = await parsedDoc.getPage(i);
      const content = await pg.getTextContent();
      extractedViaPdfJs += content.items.map((it) => ('str' in it ? it.str : '')).join(' ');
    }
    await loadingTask.destroy();

    expect(extractedViaPdfJs).not.toContain(canary);
    expect(extractedViaPdfJs.trim()).toBe('');
    await expect(ws).toContainText('pixel-flattened page(s) with metadata stripped');
  });

  test('7. Intranet: /intranet generates a valid 1-page Forward-to-IT PDF Security Brief locally with zero egress', async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    page.on('request', (req) => {
      const url = req.url();
      if (!url.startsWith('http://127.0.0.1:') && !url.startsWith('http://localhost:') && !url.startsWith('data:') && !url.startsWith('blob:')) {
        externalRequests.push(url);
      }
    });

    await page.goto('/intranet', { waitUntil: 'load' });
    await expect(page.getByRole('heading', { name: /100 Browser-Local Tools/i })).toBeVisible();
    await expect(page.locator('body')).toContainText('$950');
    await expect(page.locator('body')).toContainText('$3,600');

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Download 1-Page.*Forward to IT.*PDF Brief/i }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe('QuickTools-Vault-IT-Security-Brief.pdf');
    const outPath = await download.path();
    expect(outPath).toBeTruthy();
    const outBytes = fs.readFileSync(outPath!);
    expect(outBytes.subarray(0, 5).toString('ascii')).toBe('%PDF-');
    expect(outBytes.length).toBeGreaterThan(1500);
    expect(externalRequests).toEqual([]);
  });
});
