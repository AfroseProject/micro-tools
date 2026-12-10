import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const srcWorker = path.join(root, 'node_modules', 'pdfjs-dist', 'build', 'pdf.worker.min.mjs');
const destDir = path.join(root, 'public', 'vendor', 'pdfjs');
const destWorker = path.join(destDir, 'pdf.worker.min.mjs');

if (!fs.existsSync(srcWorker)) {
  console.error('[sync-pdfjs] Missing node_modules/pdfjs-dist/build/pdf.worker.min.mjs. Run npm install first.');
  process.exit(1);
}

fs.mkdirSync(destDir, { recursive: true });

// Remove legacy vulnerable v3 files if still present
for (const legacy of ['pdf.min.js', 'pdf.worker.min.js']) {
  const legacyPath = path.join(destDir, legacy);
  if (fs.existsSync(legacyPath)) {
    fs.unlinkSync(legacyPath);
  }
}

fs.copyFileSync(srcWorker, destWorker);
console.log('[sync-pdfjs] Synced local pdfjs-dist worker -> public/vendor/pdfjs/pdf.worker.min.mjs');