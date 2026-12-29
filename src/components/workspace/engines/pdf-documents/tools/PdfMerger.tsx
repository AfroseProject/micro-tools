'use client';

import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Trash2, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { downloadBytes } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback } from '../shared';

// #21 PDF Merger
export default function PdfMerger() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const moveFile = (idx: number, dir: -1 | 1) => {
    const next = [...files];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setFiles(next);
  };

  const mergeAll = async () => {
    if (files.length < 2) {
      setError('Add at least 2 PDF files to merge.');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const merged = await PDFDocument.create();
      for (const f of files) {
        const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const out = await merged.save();
      downloadBytes(out, 'merged-document.pdf', 'application/pdf');
      setStatus(`Merged ${files.length} PDFs (${merged.getPageCount()} total pages).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to merge PDFs.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label="Select Multiple PDF Files to Merge"
        accept="application/pdf"
        multiple
        onFiles={(list) => {
          setError(null);
          setFiles((prev) => [...prev, ...Array.from(list)]);
        }}
      />

      {files.length > 0 && (
        <div className="space-y-2">
          {files.map((f, idx) => (
            <div
              key={`${f.name}-${idx}`}
              className="flex items-center justify-between bg-surface-subtle border border-border rounded-xl px-4 py-2.5 text-xs"
            >
              <span className="font-mono text-foreground truncate">
                {idx + 1}. {f.name} ({(f.size / 1024).toFixed(1)} KB)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => moveFile(idx, -1)}
                  className="p-1.5 text-muted-foreground hover:text-foreground"
                  title="Move Up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => moveFile(idx, 1)}
                  className="p-1.5 text-muted-foreground hover:text-foreground"
                  title="Move Down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setFiles(files.filter((_, i) => i !== idx))}
                  className="p-1.5 text-muted-foreground hover:text-rose-400"
                  title="Remove"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Feedback error={error} status={status} />

      <button
        onClick={mergeAll}
        disabled={busy || files.length < 2}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        Merge {files.length} PDFs
      </button>
    </div>
  );
}
