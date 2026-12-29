'use client';

import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download } from 'lucide-react';
import { downloadBytes } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback } from '../shared';

// #27 Images to PDF Creator
export default function ImagesToPdfCreator() {
  const [files, setFiles] = useState<File[]>([]);
  const [imgPageMode, setImgPageMode] = useState<'fit' | 'a4'>('a4');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const fileToPngBytes = (file: File): Promise<Uint8Array> =>
    new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0);
        canvas.toBlob((blob) => {
          URL.revokeObjectURL(url);
          if (!blob) return reject(new Error('PNG conversion failed'));
          blob.arrayBuffer().then((ab) => resolve(new Uint8Array(ab)));
        }, 'image/png');
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Failed to decode ${file.name}`));
      };
      img.src = url;
    });

  const createPdfFromImages = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.create();
      for (const f of files) {
        let embedded;
        if (f.type === 'image/jpeg') {
          embedded = await doc.embedJpg(await f.arrayBuffer());
        } else if (f.type === 'image/png') {
          embedded = await doc.embedPng(await f.arrayBuffer());
        } else {
          embedded = await doc.embedPng(await fileToPngBytes(f));
        }

        if (imgPageMode === 'fit') {
          const page = doc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, {
            x: 0,
            y: 0,
            width: embedded.width,
            height: embedded.height,
          });
        } else {
          const a4W = 595.28;
          const a4H = 841.89;
          const margin = 36;
          const scale = Math.min(
            (a4W - margin * 2) / embedded.width,
            (a4H - margin * 2) / embedded.height
          );
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          const page = doc.addPage([a4W, a4H]);
          page.drawImage(embedded, {
            x: (a4W - drawW) / 2,
            y: (a4H - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }
      downloadBytes(await doc.save(), 'images-bundle.pdf', 'application/pdf');
      setStatus(`Created ${files.length}-page PDF from uploaded images.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to build PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label="Upload JPG, PNG, or WEBP Images"
        accept="image/*"
        multiple
        onFiles={(list) => setFiles((prev) => [...prev, ...Array.from(list)])}
      />

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={imgPageMode}
          onChange={(e) => setImgPageMode(e.target.value as 'fit' | 'a4')}
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
        >
          <option value="a4">A4 Page Size (Centered with Margins)</option>
          <option value="fit">Exact Image Dimensions</option>
        </select>
        <button
          onClick={createPdfFromImages}
          disabled={busy || files.length === 0}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
        >
          <Download className="w-4 h-4" /> Create PDF ({files.length} images)
        </button>
        {files.length > 0 && (
          <button
            onClick={() => setFiles([])}
            className="text-xs text-muted-foreground hover:text-rose-400"
          >
            Clear List
          </button>
        )}
      </div>

      {files.length > 0 && (
        <div className="text-xs text-muted-foreground font-mono">
          Queue: {files.map((f) => f.name).join(' → ')}
        </div>
      )}
      <Feedback error={error} status={status} />
    </div>
  );
}
