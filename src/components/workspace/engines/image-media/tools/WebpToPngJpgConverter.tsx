'use client';

import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { loadImageElement, useObjectUrl } from '../shared';

export default function WebpToPngJpgConverter() {
  const { url: webpSrc, setFromBlob: setWebpBlob } = useObjectUrl();
  const [webpName, setWebpName] = useState('');
  const [webpOutFmt, setWebpOutFmt] = useState<'image/png' | 'image/jpeg'>('image/png');
  const { url: webpOutUrl, setFromBlob: setWebpOutBlob } = useObjectUrl();

  const convertWebp = async () => {
    if (!webpSrc) return;
    const img = await loadImageElement(webpSrc);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    if (webpOutFmt === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(img, 0, 0);
    c.toBlob(
      (b) => {
        if (b) setWebpOutBlob(b);
      },
      webpOutFmt,
      0.92
    );
  };

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-8 cursor-pointer bg-surface-subtle/60">
        <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">
          {webpName || 'Upload WEBP Image'}
        </span>
        <input
          type="file"
          accept="image/webp,image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setWebpName(f.name);
              setWebpBlob(f);
              setWebpOutBlob(null);
            }
          }}
          className="hidden"
        />
      </label>

      <div className="flex flex-wrap gap-3 text-xs">
        <select
          value={webpOutFmt}
          onChange={(e) => setWebpOutFmt(e.target.value as 'image/png' | 'image/jpeg')}
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-foreground"
        >
          <option value="image/png">Export as PNG (Lossless)</option>
          <option value="image/jpeg">Export as JPG</option>
        </select>
        <button
          onClick={convertWebp}
          disabled={!webpSrc}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
        >
          Convert Image
        </button>
      </div>

      {webpOutUrl && (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={webpOutUrl} alt="Converted preview" className="max-h-64 rounded-xl border border-border" />
          <a
            href={webpOutUrl}
            download={`${webpName.replace(/\.[^.]+$/, '') || 'converted'}.${
              webpOutFmt === 'image/png' ? 'png' : 'jpg'
            }`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download {webpOutFmt === 'image/png' ? 'PNG' : 'JPG'}
          </a>
        </div>
      )}
    </div>
  );
}
