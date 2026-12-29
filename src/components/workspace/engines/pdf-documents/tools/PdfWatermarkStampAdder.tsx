'use client';

import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb, degrees } from 'pdf-lib';
import { Download } from 'lucide-react';
import { downloadBytes, sanitizeWinAnsi } from '@/lib/pdf/pdf-helpers';
import { UploadBox, Feedback, inspectPdfPageCount } from '../shared';

// #24 PDF Watermark / Stamp Adder
export default function PdfWatermarkStampAdder() {
  const [singleFile, setSingleFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmSize, setWmSize] = useState(48);
  const [wmOpacity, setWmOpacity] = useState(0.28);
  const [wmAngle, setWmAngle] = useState(45);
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

  const applyWatermark = async () => {
    if (!singleFile || !wmText.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.load(await singleFile.arrayBuffer(), {
        ignoreEncryption: true,
      });
      const font = await doc.embedFont(StandardFonts.HelveticaBold);
      const safeText = sanitizeWinAnsi(wmText.trim());
      const textWidth = font.widthOfTextAtSize(safeText, wmSize);

      for (const page of doc.getPages()) {
        const { width, height } = page.getSize();
        page.drawText(safeText, {
          x: Math.max(24, (width - textWidth * 0.7) / 2),
          y: height / 2,
          size: wmSize,
          font,
          color: rgb(0.45, 0.45, 0.55),
          opacity: wmOpacity,
          rotate: degrees(wmAngle),
        });
      }
      downloadBytes(await doc.save(), 'watermarked.pdf', 'application/pdf');
      setStatus(`Stamped "${safeText}" across ${doc.getPageCount()} pages.`);
    } catch {
      setError('Failed to watermark PDF.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={
          singleFile ? `${singleFile.name} (${pageCount} pages)` : 'Upload PDF to Watermark'
        }
        accept="application/pdf"
        onFiles={(list) => handleUpload(list[0])}
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
        <div className="sm:col-span-2">
          <label className="block text-muted-foreground mb-1">Stamp Text</label>
          <input
            value={wmText}
            onChange={(e) => setWmText(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Font Size ({wmSize}pt)</label>
          <input
            type="range"
            min={16}
            max={96}
            value={wmSize}
            onChange={(e) => setWmSize(Number(e.target.value))}
            className="w-full accent-indigo-500 mt-2"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">
            Opacity ({Math.round(wmOpacity * 100)}%) • Angle ({wmAngle}°)
          </label>
          <div className="flex gap-2 mt-2">
            <input
              type="range"
              min={0.05}
              max={0.9}
              step={0.05}
              value={wmOpacity}
              onChange={(e) => setWmOpacity(Number(e.target.value))}
              className="w-1/2 accent-indigo-500"
            />
            <input
              type="range"
              min={-90}
              max={90}
              step={5}
              value={wmAngle}
              onChange={(e) => setWmAngle(Number(e.target.value))}
              className="w-1/2 accent-indigo-500"
            />
          </div>
        </div>
      </div>

      <Feedback error={error} status={status} />

      <button
        onClick={applyWatermark}
        disabled={busy || !singleFile}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
      >
        <Download className="w-4 h-4" /> Apply Watermark &amp; Download
      </button>
    </div>
  );
}
