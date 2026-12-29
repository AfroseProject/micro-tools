'use client';

import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download } from 'lucide-react';
import { downloadBytes, sanitizeWinAnsi } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback, inspectPdfPageCount } from '../shared';

// #25 PDF Page Numberer
export default function PdfPageNumberer() {
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [numPosition, setNumPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>(
    'bottom-center'
  );
  const [numTemplate, setNumTemplate] = useState('Page {n} of {total}');
  const [numStart, setNumStart] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatus(null);
    try {
      const count = await inspectPdfPageCount(file);
      setSingleFile(file);
      setPageCount(count);
    } catch {
      setError('Could not read PDF file. Ensure it is a valid, uncorrupted PDF.');
    }
  };

  const addNumbers = async () => {
    if (!singleFile) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(await singleFile.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const pages = doc.getPages();
      const total = pages.length;

      pages.forEach((page, i) => {
        const { width, height } = page.getSize();
        const label = sanitizeWinAnsi(
          numTemplate
            .replace('{n}', String(i + numStart))
            .replace('{total}', String(total + numStart - 1))
        );
        const textW = font.widthOfTextAtSize(label, 11);
        const x =
          numPosition === 'bottom-center'
            ? (width - textW) / 2
            : Math.max(24, width - textW - 36);
        const y = numPosition === 'top-right' ? height - 32 : 24;

        page.drawText(label, { x, y, size: 11, font, color: rgb(0.25, 0.25, 0.3) });
      });

      downloadBytes(await doc.save(), 'numbered.pdf', 'application/pdf');
      setStatus(`Added page numbers to ${total} pages.`);
    } catch {
      setError('Failed to number PDF pages.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={
          singleFile ? `${singleFile.name} (${pageCount} pages)` : 'Upload PDF to Add Page Numbers'
        }
        accept="application/pdf"
        onFiles={(list) => handleUpload(list[0])}
      />

      <div className="grid sm:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">Position</label>
          <select
            value={numPosition}
            onChange={(e) =>
              setNumPosition(
                e.target.value as 'bottom-center' | 'bottom-right' | 'top-right'
              )
            }
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2.5 text-foreground"
          >
            <option value="bottom-center">Bottom Center</option>
            <option value="bottom-right">Bottom Right</option>
            <option value="top-right">Top Right</option>
          </select>
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Format ({'{n}'} / {'{total}'})</label>
          <input
            value={numTemplate}
            onChange={(e) => setNumTemplate(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground font-mono"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Start Number</label>
          <input
            type="number"
            min={1}
            value={numStart}
            onChange={(e) => setNumStart(Math.max(1, Number(e.target.value) || 1))}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground font-mono"
          />
        </div>
      </div>

      <Feedback error={error} status={status} />

      <button
        onClick={addNumbers}
        disabled={busy || !singleFile}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
      >
        <Download className="w-4 h-4" /> Number Pages &amp; Download
      </button>
    </div>
  );
}
