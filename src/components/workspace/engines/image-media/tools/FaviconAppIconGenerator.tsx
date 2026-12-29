'use client';

import { useState } from 'react';
import JSZip from 'jszip';
import { Download } from 'lucide-react';
import { downloadBlob, loadImageElement, UploadBox, useObjectUrl } from '../shared';

const FAVICON_SIZES = [16, 32, 48, 180, 192, 512];

export default function FaviconAppIconGenerator() {
  const { url: srcUrl, setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const url = setSrcBlob(file);
    if (!url) return;
    try {
      await loadImageElement(url);
      setSrcFile(file);
    } catch {
      setSrcBlob(null);
      setError('Unsupported or corrupted image file.');
    }
  };

  const exportFaviconZip = async () => {
    if (!srcUrl) return;
    const img = await loadImageElement(srcUrl);
    const zip = new JSZip();

    for (const s of FAVICON_SIZES) {
      const c = document.createElement('canvas');
      c.width = s;
      c.height = s;
      const ctx = c.getContext('2d');
      if (!ctx) continue;
      ctx.drawImage(img, 0, 0, s, s);
      const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
      if (blob) {
        const name =
          s === 180
            ? 'apple-touch-icon.png'
            : s >= 192
            ? `android-chrome-${s}x${s}.png`
            : `favicon-${s}x${s}.png`;
        zip.file(name, blob);
      }
    }

    const manifest = {
      name: 'QuickTools App',
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
    };
    zip.file('site.webmanifest', JSON.stringify(manifest, null, 2));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(zipBlob, 'favicons-pack.zip');
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={srcFile ? srcFile.name : 'Upload Square Logo (512×512 PNG/JPG Recommended)'}
        onFile={handleUpload}
      />
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}
      {srcUrl && (
        <div className="flex flex-wrap items-end gap-4 bg-surface-subtle border border-border rounded-2xl p-5">
          {FAVICON_SIZES.slice(0, 5).map((s) => (
            <div key={s} className="text-center space-y-1.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={srcUrl}
                alt={`${s}px icon`}
                style={{ width: Math.min(64, s), height: Math.min(64, s) }}
                className="rounded-lg border border-border-strong mx-auto object-cover"
              />
              <div className="text-[10px] font-mono text-muted-foreground">
                {s}×{s}
              </div>
            </div>
          ))}
        </div>
      )}
      <button
        onClick={exportFaviconZip}
        disabled={!srcUrl}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
      >
        <Download className="w-4 h-4" /> Download Full Favicon Pack (.zip)
      </button>
    </div>
  );
}
