'use client';

import { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Download, Plus, Trash2, ShieldCheck } from 'lucide-react';
import { downloadBytes, openSafePdfDocument } from '@/lib/pdf/pdf-helpers';
import { NumInput, Feedback } from '../shared';

interface RedactionBox {
  id: string;
  page: number;
  /** Normalized 0..1 coordinates relative to page width/height (immune to CSS/DPR scaling). */
  x: number;
  y: number;
  w: number;
  h: number;
}

const REDACTION_RENDER_SCALE = 2.2; // ~158 DPI crisp text without 40 MB PNG bloat
const REDACTION_JPEG_QUALITY = 0.92;

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

// #32 PDF Redactor (Destructive Pixel-Flattened Redaction)
export default function PdfRedactor() {
  const [redactFile, setRedactFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [redactPageCount, setRedactPageCount] = useState(1);
  const [previewPage, setPreviewPage] = useState(1);
  const [flattenAll, setFlattenAll] = useState(false);
  const [boxes, setBoxes] = useState<RedactionBox[]>([
    { id: '1', page: 1, x: 0.08, y: 0.08, w: 0.55, h: 0.1 },
  ]);
  const [dragOrigin, setDragOrigin] = useState<{ x: number; y: number } | null>(null);
  const [dragCurrent, setDragCurrent] = useState<{ x: number; y: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const loadRedactPdf = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatus(null);
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      const count = doc.getPageCount();
      setRedactFile(file);
      setPdfBytes(bytes);
      setRedactPageCount(count);
      setPreviewPage(1);
    } catch {
      setError('Could not load PDF.');
    }
  };

  // Render active page preview via local pdfjs-dist worker
  useEffect(() => {
    if (!pdfBytes || !previewCanvasRef.current) return;
    let active = true;

    (async () => {
      try {
        const pdf = await openSafePdfDocument(pdfBytes.slice());
        if (!active) return;
        const pageNum = Math.max(1, Math.min(previewPage, pdf.numPages));
        const page = await pdf.getPage(pageNum);
        if (!active || !previewCanvasRef.current) return;
        const viewport = page.getViewport({ scale: 1.25 });
        const canvas = previewCanvasRef.current;
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      } catch {
        // Preview render failure does not block export error handling
      }
    })();

    return () => {
      active = false;
    };
  }, [pdfBytes, previewPage]);

  const getNormalizedPoint = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: clamp01((e.clientX - rect.left) / Math.max(1, rect.width)),
      y: clamp01((e.clientY - rect.top) / Math.max(1, rect.height)),
    };
  };

  const applyRedactions = async () => {
    if (!redactFile || !pdfBytes) return;
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const srcDoc = await PDFDocument.load(pdfBytes.slice(), { ignoreEncryption: true });
      const pdfjsDoc = await openSafePdfDocument(pdfBytes.slice());
      const outDoc = await PDFDocument.create();

      // Strip all document Info-dictionary metadata from the fresh output PDF
      outDoc.setTitle('');
      outDoc.setAuthor('');
      outDoc.setSubject('');
      outDoc.setKeywords([]);
      outDoc.setCreator('');
      outDoc.setProducer('');

      const totalPages = srcDoc.getPageCount();
      let flattenedCount = 0;

      for (let pageIdx = 0; pageIdx < totalPages; pageIdx++) {
        const pageNum = pageIdx + 1;
        const pageBoxes = boxes.filter((b) => b.page === pageNum);
        const shouldFlatten = flattenAll || pageBoxes.length > 0;

        if (!shouldFlatten) {
          const [copied] = await outDoc.copyPages(srcDoc, [pageIdx]);
          outDoc.addPage(copied);
          continue;
        }

        // True destructive redaction: render page to high-res offscreen Canvas,
        // paint solid black over normalized boxes, and embed flattened JPEG into fresh page.
        const pdfPage = await pdfjsDoc.getPage(pageNum);
        const origViewport = pdfPage.getViewport({ scale: 1 });
        const hiResViewport = pdfPage.getViewport({ scale: REDACTION_RENDER_SCALE });

        const offscreen = document.createElement('canvas');
        offscreen.width = Math.max(1, Math.round(hiResViewport.width));
        offscreen.height = Math.max(1, Math.round(hiResViewport.height));
        const ctx = offscreen.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D context unavailable.');

        // Paint opaque white background so JPEG never renders transparent PDFs as black
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, offscreen.width, offscreen.height);
        await pdfPage.render({ canvas: offscreen, canvasContext: ctx, viewport: hiResViewport }).promise;

        // Permanently burn redaction rectangles into pixel buffer using normalized coordinates
        ctx.fillStyle = '#000000';
        for (const box of pageBoxes) {
          const bx = Math.floor(clamp01(box.x) * offscreen.width);
          const by = Math.floor(clamp01(box.y) * offscreen.height);
          const bw = Math.ceil(clamp01(box.w) * offscreen.width);
          const bh = Math.ceil(clamp01(box.h) * offscreen.height);
          ctx.fillRect(bx, by, bw, bh);
        }

        const jpegBlob = await new Promise<Blob | null>((resolve) =>
          offscreen.toBlob(resolve, 'image/jpeg', REDACTION_JPEG_QUALITY)
        );
        if (!jpegBlob) throw new Error('Failed to rasterize redacted page.');

        const embeddedImg = await outDoc.embedJpg(await jpegBlob.arrayBuffer());
        const outPage = outDoc.addPage([origViewport.width, origViewport.height]);
        outPage.drawImage(embeddedImg, {
          x: 0,
          y: 0,
          width: origViewport.width,
          height: origViewport.height,
        });
        flattenedCount++;
      }

      const outBytes = await outDoc.save();
      downloadBytes(outBytes, `redacted-${redactFile.name}`, 'application/pdf');
      setStatus(
        `Permanently burned ${boxes.length} redaction block(s) across ${flattenedCount} pixel-flattened page(s) with metadata stripped.`
      );
    } catch {
      setError('Failed to apply permanent redactions. Ensure the file is a valid PDF.');
    } finally {
      setBusy(false);
    }
  };

  const updateBoxPct = (id: string, field: 'page' | 'x' | 'y' | 'w' | 'h', val: number) => {
    setBoxes((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, [field]: field === 'page' ? Math.max(1, Math.min(redactPageCount, val)) : clamp01(val / 100) }
          : b
      )
    );
  };

  const activePageBoxes = boxes.filter((b) => b.page === previewPage);

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs p-3.5 rounded-2xl">
        <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
        <span>
          <strong>True Destructive Redaction:</strong> Redacted pages are rasterized at 2.2× (~158 DPI) into a fresh PDF with all underlying text layers, annotations, and document metadata permanently stripped.
        </span>
      </div>

      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-indigo-500/60 rounded-2xl p-7 cursor-pointer bg-surface-subtle/60">
        <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">
          {redactFile
            ? `${redactFile.name} (${redactPageCount} page${redactPageCount === 1 ? '' : 's'})`
            : 'Upload PDF to Permanently Redact'}
        </span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => loadRedactPdf(e.target.files?.[0])}
          className="hidden"
        />
      </label>

      {pdfBytes && (
        <div className="space-y-3 bg-surface-subtle border border-border rounded-2xl p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground font-semibold">
              Click &amp; drag on Page {previewPage} to draw a permanent blackout box
            </span>
            {redactPageCount > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                  disabled={previewPage <= 1}
                  className="px-2.5 py-1 rounded-lg bg-surface-hover border border-border-strong text-foreground disabled:opacity-50"
                >
                  Prev
                </button>
                <span className="font-mono text-muted-foreground">
                  {previewPage} / {redactPageCount}
                </span>
                <button
                  type="button"
                  onClick={() => setPreviewPage((p) => Math.min(redactPageCount, p + 1))}
                  disabled={previewPage >= redactPageCount}
                  className="px-2.5 py-1 rounded-lg bg-surface-hover border border-border-strong text-foreground disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          <div className="flex justify-center overflow-auto max-h-[420px]">
            <div
              className="relative inline-block cursor-crosshair select-none border border-border-strong rounded-lg overflow-hidden"
              onMouseDown={(e) => {
                const pt = getNormalizedPoint(e);
                setDragOrigin(pt);
                setDragCurrent(pt);
              }}
              onMouseMove={(e) => {
                if (!dragOrigin) return;
                setDragCurrent(getNormalizedPoint(e));
              }}
              onMouseUp={(e) => {
                if (!dragOrigin) return;
                const end = getNormalizedPoint(e);
                const x = Math.min(dragOrigin.x, end.x);
                const y = Math.min(dragOrigin.y, end.y);
                const w = Math.abs(end.x - dragOrigin.x);
                const h = Math.abs(end.y - dragOrigin.y);
                if (w >= 0.01 && h >= 0.01) {
                  setBoxes((prev) => [
                    ...prev,
                    { id: String(Date.now()), page: previewPage, x, y, w, h },
                  ]);
                }
                setDragOrigin(null);
                setDragCurrent(null);
              }}
              onMouseLeave={() => {
                setDragOrigin(null);
                setDragCurrent(null);
              }}
            >
              <canvas ref={previewCanvasRef} className="block max-w-full h-auto" />
              {activePageBoxes.map((b) => (
                <div
                  key={b.id}
                  style={{
                    left: `${b.x * 100}%`,
                    top: `${b.y * 100}%`,
                    width: `${b.w * 100}%`,
                    height: `${b.h * 100}%`,
                  }}
                  className="absolute bg-black/90 border border-rose-500/80 pointer-events-none"
                />
              ))}
              {dragOrigin && dragCurrent && (
                <div
                  style={{
                    left: `${Math.min(dragOrigin.x, dragCurrent.x) * 100}%`,
                    top: `${Math.min(dragOrigin.y, dragCurrent.y) * 100}%`,
                    width: `${Math.abs(dragCurrent.x - dragOrigin.x) * 100}%`,
                    height: `${Math.abs(dragCurrent.y - dragOrigin.y) * 100}%`,
                  }}
                  className="absolute bg-black/75 border-2 border-dashed border-amber-400 pointer-events-none"
                />
              )}
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {boxes.map((b, idx) => (
          <div
            key={b.id}
            className="grid grid-cols-2 sm:grid-cols-6 gap-2 bg-surface-subtle border border-border rounded-xl p-3 text-xs items-end"
          >
            <NumInput
              label={`Box ${idx + 1} Page`}
              val={b.page}
              min={1}
              max={redactPageCount}
              onChange={(v) => updateBoxPct(b.id, 'page', v)}
            />
            <NumInput
              label="Left (%)"
              val={Math.round(b.x * 100)}
              min={0}
              max={95}
              onChange={(v) => updateBoxPct(b.id, 'x', v)}
            />
            <NumInput
              label="Top (%)"
              val={Math.round(b.y * 100)}
              min={0}
              max={95}
              onChange={(v) => updateBoxPct(b.id, 'y', v)}
            />
            <NumInput
              label="Width (%)"
              val={Math.round(b.w * 100)}
              min={2}
              max={100}
              onChange={(v) => updateBoxPct(b.id, 'w', v)}
            />
            <NumInput
              label="Height (%)"
              val={Math.round(b.h * 100)}
              min={2}
              max={100}
              onChange={(v) => updateBoxPct(b.id, 'h', v)}
            />
            <button
              type="button"
              onClick={() => setBoxes((prev) => prev.filter((x) => x.id !== b.id))}
              className="inline-flex items-center justify-center gap-1 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-semibold"
            >
              <Trash2 className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <button
          type="button"
          onClick={() =>
            setBoxes((prev) => [
              ...prev,
              { id: String(Date.now()), page: previewPage, x: 0.1, y: 0.25, w: 0.45, h: 0.08 },
            ])
          }
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-subtle border border-border-strong font-semibold text-foreground"
        >
          <Plus className="w-3.5 h-3.5" /> Add Redaction Box
        </button>

        <label className="inline-flex items-center gap-2 bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-muted-foreground cursor-pointer">
          <input
            type="checkbox"
            checked={flattenAll}
            onChange={(e) => setFlattenAll(e.target.checked)}
            className="accent-indigo-500"
          />
          Flatten all pages (image-only PDF)
        </label>

        <button
          type="button"
          onClick={applyRedactions}
          disabled={!redactFile || busy || boxes.length === 0}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
        >
          <Download className="w-4 h-4" />
          {busy ? 'Rasterizing & Redacting...' : 'Burn Permanent Redactions & Download PDF'}
        </button>
      </div>

      <Feedback error={error} status={status} />
    </div>
  );
}
