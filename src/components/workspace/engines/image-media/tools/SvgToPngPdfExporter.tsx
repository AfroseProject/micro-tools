'use client';

import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Upload } from 'lucide-react';
import { downloadBlob, downloadBytes, loadImageElement } from '../shared';

export default function SvgToPngPdfExporter() {
  const [svgMarkup, setSvgMarkup] = useState(
    `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240" viewBox="0 0 400 240">\n  <rect width="400" height="240" rx="24" fill="#1e1b4b"/>\n  <circle cx="90" cy="120" r="52" fill="#6366f1"/>\n  <text x="165" y="132" font-family="sans-serif" font-size="34" font-weight="bold" fill="#ffffff">QuickTools</text>\n</svg>`
  );
  const [svgScale, setSvgScale] = useState(2);
  const [error, setError] = useState<string | null>(null);

  const rasterizeSvg = async (): Promise<HTMLCanvasElement> => {
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    try {
      const img = await loadImageElement(url);
      const w = Math.max(100, (img.naturalWidth || 400) * svgScale);
      const h = Math.max(100, (img.naturalHeight || 240) * svgScale);
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(img, 0, 0, w, h);
      return c;
    } finally {
      URL.revokeObjectURL(url);
    }
  };

  const exportSvgPng = async () => {
    setError(null);
    try {
      const c = await rasterizeSvg();
      c.toBlob((b) => b && downloadBlob(b, `vector-${svgScale}x.png`), 'image/png');
    } catch {
      setError('Invalid SVG markup. Make sure the root <svg> has xmlns="http://www.w3.org/2000/svg".');
    }
  };

  const exportSvgPdf = async () => {
    setError(null);
    try {
      const c = await rasterizeSvg();
      const pngBlob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
      if (!pngBlob) throw new Error('Rasterize failed');
      const doc = await PDFDocument.create();
      const embedded = await doc.embedPng(await pngBlob.arrayBuffer());
      const page = doc.addPage([embedded.width, embedded.height]);
      page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
      downloadBytes(await doc.save(), 'vector-export.pdf', 'application/pdf');
    } catch {
      setError('Could not export SVG to PDF. Verify valid SVG XML syntax.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-subtle border border-border-strong text-foreground cursor-pointer">
          <Upload className="w-3.5 h-3.5 text-indigo-400" /> Load .svg File
          <input
            type="file"
            accept=".svg,image/svg+xml"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) f.text().then(setSvgMarkup);
            }}
            className="hidden"
          />
        </label>
        <select
          value={svgScale}
          onChange={(e) => setSvgScale(Number(e.target.value))}
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
        >
          <option value={1}>Scale: 1x</option>
          <option value={2}>Scale: 2x (Retina)</option>
          <option value={4}>Scale: 4x (Print HD)</option>
        </select>
        <button
          onClick={exportSvgPng}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white"
        >
          <Download className="w-3.5 h-3.5" /> Export PNG
        </button>
        <button
          onClick={exportSvgPdf}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-white"
        >
          <Download className="w-3.5 h-3.5" /> Export PDF
        </button>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      <textarea
        rows={9}
        value={svgMarkup}
        onChange={(e) => setSvgMarkup(e.target.value)}
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
      />
    </div>
  );
}
