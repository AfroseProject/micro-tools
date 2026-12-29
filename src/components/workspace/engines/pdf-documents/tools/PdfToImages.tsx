'use client';

import { useState } from 'react';
import JSZip from 'jszip';
import { Download, Loader2 } from 'lucide-react';
import { downloadBlob, openSafePdfDocument } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback, inspectPdfPageCount } from '../shared';

interface RenderedPageImage {
  page: number;
  dataUrl: string;
}

// #26 PDF to Images (JPG/PNG) — Hardened pdfjs-dist@6.5.438 (isEvalSupported: false)
export default function PdfToImages() {
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [imgFormat, setImgFormat] = useState<'png' | 'jpeg'>('png');
  const [imgScale, setImgScale] = useState<number>(1.5);
  const [renderedImages, setRenderedImages] = useState<RenderedPageImage[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatus(null);
    setRenderedImages([]);
    try {
      const count = await inspectPdfPageCount(file);
      setSingleFile(file);
      setPageCount(count);
    } catch {
      setError('Could not read PDF file. Ensure it is a valid, uncorrupted PDF.');
    }
  };

  const renderAllPages = async () => {
    if (!singleFile) return;
    setBusy(true);
    setError(null);
    setRenderedImages([]);
    try {
      const bytes = new Uint8Array(await singleFile.arrayBuffer());
      const pdf = await openSafePdfDocument(bytes);
      const results: RenderedPageImage[] = [];

      for (let p = 1; p <= pdf.numPages; p++) {
        const page = await pdf.getPage(p);
        const viewport = page.getViewport({ scale: imgScale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;
        if (imgFormat === 'jpeg') {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        await page.render({ canvas, canvasContext: ctx, viewport }).promise;
        results.push({
          page: p,
          dataUrl: canvas.toDataURL(`image/${imgFormat}`, 0.92),
        });
      }
      setRenderedImages(results);
      setStatus(`Rendered ${results.length} page(s) to ${imgFormat.toUpperCase()}.`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to render PDF pages into images.'
      );
    } finally {
      setBusy(false);
    }
  };

  const downloadAllZip = async () => {
    const zip = new JSZip();
    renderedImages.forEach((img) => {
      const b64 = img.dataUrl.split(',')[1];
      zip.file(`page-${String(img.page).padStart(3, '0')}.${imgFormat}`, b64, {
        base64: true,
      });
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, `pdf-images-${imgFormat}.zip`);
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={
          singleFile ? `${singleFile.name} (${pageCount} pages)` : 'Upload PDF to Render Images'
        }
        accept="application/pdf"
        onFiles={(list) => handleUpload(list[0])}
      />

      <div className="flex flex-wrap gap-3 items-center text-xs">
        <select
          value={imgFormat}
          onChange={(e) => setImgFormat(e.target.value as 'png' | 'jpeg')}
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-foreground"
        >
          <option value="png">PNG (Lossless)</option>
          <option value="jpeg">JPG (Smaller Size)</option>
        </select>
        <select
          value={imgScale}
          onChange={(e) => setImgScale(Number(e.target.value))}
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-foreground"
        >
          <option value={1}>Scale: 1x (Fast)</option>
          <option value={1.5}>Scale: 1.5x (Balanced)</option>
          <option value={2}>Scale: 2x (High DPI)</option>
        </select>
        <button
          onClick={renderAllPages}
          disabled={busy || !singleFile}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
          Render Pages
        </button>
        {renderedImages.length > 0 && (
          <button
            onClick={downloadAllZip}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download All as ZIP
          </button>
        )}
      </div>

      <Feedback error={error} status={status} />

      {renderedImages.length > 0 && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {renderedImages.map((img) => (
            <div
              key={img.page}
              className="bg-surface-subtle border border-border rounded-2xl p-3 space-y-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.dataUrl}
                alt={`Page ${img.page}`}
                className="w-full rounded-lg border border-border"
              />
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Page {img.page}</span>
                <a
                  href={img.dataUrl}
                  download={`page-${img.page}.${imgFormat}`}
                  className="text-indigo-400 hover:underline font-semibold"
                >
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
