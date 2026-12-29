'use client';

import { useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { CopyBtn, useCopyKey } from '../shared';

export default function Base64ImageConverter() {
  const { copied, copyText } = useCopyKey();
  const [b64Mode, setB64Mode] = useState<'img-to-b64' | 'b64-to-img'>('img-to-b64');
  const [b64DataUri, setB64DataUri] = useState('');

  const readAsDataUri = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setB64DataUri(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const previewSrc = b64DataUri.trim().startsWith('data:image')
    ? b64DataUri.trim()
    : b64DataUri.trim().length > 20
    ? `data:image/png;base64,${b64DataUri.trim()}`
    : '';

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          onClick={() => setB64Mode('img-to-b64')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            b64Mode === 'img-to-b64'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Image → Base64
        </button>
        <button
          onClick={() => setB64Mode('b64-to-img')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            b64Mode === 'b64-to-img'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Base64 → Image
        </button>
      </div>

      {b64Mode === 'img-to-b64' && (
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-7 cursor-pointer bg-surface-subtle/60">
          <Upload className="w-6 h-6 text-indigo-400 mb-2" />
          <span className="text-sm font-semibold text-foreground">Upload Image to Encode as Base64 Data URI</span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => readAsDataUri(e.target.files?.[0])}
            className="hidden"
          />
        </label>
      )}

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs text-muted-foreground">Base64 / Data URI String</label>
          <CopyBtn copied={copied === 'b64'} onClick={() => copyText(b64DataUri, 'b64')} />
        </div>
        <textarea
          rows={5}
          value={b64DataUri}
          onChange={(e) => setB64DataUri(e.target.value)}
          placeholder="data:image/png;base64,iVBORw0KGgo..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400"
        />
      </div>

      {previewSrc && (
        <div className="space-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewSrc} alt="Decoded preview" className="max-h-64 rounded-xl border border-border" />
          <a
            href={previewSrc}
            download="decoded-image.png"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download Image
          </a>
        </div>
      )}
    </div>
  );
}
