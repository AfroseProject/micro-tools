'use client';

import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { downloadBytes, downloadBlob, parsePageRange } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback, inspectPdfPageCount } from '../shared';

// #22 PDF Splitter & Page Extractor
export default function PdfSplitterExtractor() {
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [rangeStr, setRangeStr] = useState('1-2');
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
      setRangeStr(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setError('Could not read PDF file. Ensure it is a valid, uncorrupted PDF.');
    }
  };

  const extractRange = async () => {
    if (!singleFile) return;
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(await singleFile.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const indices = parsePageRange(rangeStr, src.getPageCount());
      if (indices.length === 0) {
        setError(`Enter valid page numbers between 1 and ${src.getPageCount()}.`);
        return;
      }
      const outDoc = await PDFDocument.create();
      const pages = await outDoc.copyPages(src, indices);
      pages.forEach((p) => outDoc.addPage(p));
      downloadBytes(await outDoc.save(), 'extracted-pages.pdf', 'application/pdf');
      setStatus(`Extracted ${indices.length} page(s) into extracted-pages.pdf.`);
    } catch {
      setError('Failed to extract pages.');
    } finally {
      setBusy(false);
    }
  };

  const splitAllZip = async () => {
    if (!singleFile) return;
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(await singleFile.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const zip = new JSZip();
      const total = src.getPageCount();
      for (let i = 0; i < total; i++) {
        const single = await PDFDocument.create();
        const [p] = await single.copyPages(src, [i]);
        single.addPage(p);
        zip.file(`page-${String(i + 1).padStart(3, '0')}.pdf`, await single.save());
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, 'split-pages.zip');
      setStatus(`Split ${total} pages into split-pages.zip.`);
    } catch {
      setError('Failed to split PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={singleFile ? `${singleFile.name} (${pageCount} pages)` : 'Upload PDF to Split'}
        accept="application/pdf"
        onFiles={(list) => handleUpload(list[0])}
      />

      {singleFile && (
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-muted-foreground mb-1.5">
              Page Range to Extract (e.g., 1-3, 5 — max {pageCount})
            </label>
            <input
              value={rangeStr}
              onChange={(e) => setRangeStr(e.target.value)}
              className="w-full bg-surface-subtle border border-border rounded-xl px-4 py-2.5 text-sm font-mono text-foreground"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={extractRange}
              disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              <Download className="w-4 h-4" /> Extract Selected Pages
            </button>
            <button
              onClick={splitAllZip}
              disabled={busy}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground"
            >
              <Download className="w-4 h-4" /> Split Every Page into ZIP
            </button>
          </div>
        </div>
      )}
      <Feedback error={error} status={status} />
    </div>
  );
}
