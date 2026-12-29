'use client';

import { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { Download, Trash2, ArrowUp, ArrowDown, RotateCw } from 'lucide-react';
import { downloadBytes } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback, inspectPdfPageCount } from '../shared';

interface PageOrderItem {
  originalIndex: number;
  rotation: number;
}

// #23 PDF Page Reorder & Rotator
export default function PdfPageReorderRotator() {
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [pageItems, setPageItems] = useState<PageOrderItem[]>([]);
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
      setPageItems(
        Array.from({ length: count }, (_, idx) => ({ originalIndex: idx, rotation: 0 }))
      );
    } catch {
      setError('Could not read PDF file. Ensure it is a valid, uncorrupted PDF.');
    }
  };

  const movePage = (idx: number, dir: -1 | 1) => {
    const next = [...pageItems];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setPageItems(next);
  };

  const rotatePage = (idx: number) => {
    setPageItems((prev) =>
      prev.map((item, i) =>
        i === idx ? { ...item, rotation: (item.rotation + 90) % 360 } : item
      )
    );
  };

  const exportReordered = async () => {
    if (!singleFile || pageItems.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const src = await PDFDocument.load(await singleFile.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const out = await PDFDocument.create();
      for (const item of pageItems) {
        const [copied] = await out.copyPages(src, [item.originalIndex]);
        const currentRot = copied.getRotation().angle;
        copied.setRotation(degrees((currentRot + item.rotation) % 360));
        out.addPage(copied);
      }
      downloadBytes(await out.save(), 'reordered-rotated.pdf', 'application/pdf');
      setStatus(`Exported ${pageItems.length} pages with new order and rotations.`);
    } catch {
      setError('Could not save modified PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={
          singleFile ? `${singleFile.name} (${pageCount} pages)` : 'Upload PDF to Reorder/Rotate'
        }
        accept="application/pdf"
        onFiles={(list) => handleUpload(list[0])}
      />

      {pageItems.length > 0 && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {pageItems.map((item, idx) => (
              <div
                key={`${item.originalIndex}-${idx}`}
                className="bg-surface-subtle border border-border rounded-xl p-3 flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-foreground">Page {item.originalIndex + 1}</div>
                  <div className="text-[11px] text-muted-foreground">Rotate: {item.rotation}°</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => rotatePage(idx)}
                    className="p-1.5 rounded-lg bg-surface-hover hover:bg-indigo-600 text-foreground"
                    title="Rotate 90°"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => movePage(idx, -1)}
                    className="p-1.5 rounded-lg bg-surface-hover hover:bg-surface-subtle text-muted-foreground"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => movePage(idx, 1)}
                    className="p-1.5 rounded-lg bg-surface-hover hover:bg-surface-subtle text-muted-foreground"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setPageItems(pageItems.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-lg bg-surface-hover hover:text-rose-400 text-muted-foreground"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={exportReordered}
            disabled={busy}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Export Updated PDF
          </button>
        </>
      )}
      <Feedback error={error} status={status} />
    </div>
  );
}
