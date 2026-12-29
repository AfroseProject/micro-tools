'use client';

import { useState } from 'react';
import { CopyBtn, loadImageElement, rgbToHex, UploadBox, useCopyKey, useObjectUrl } from '../shared';

export default function ColorPaletteGenerator() {
  const { copied, copyText } = useCopyKey();
  const { setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const [palette, setPalette] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const url = setSrcBlob(file);
    if (!url) return;
    try {
      const img = await loadImageElement(url);
      setSrcFile(file);
      const c = document.createElement('canvas');
      const scale = Math.min(1, 120 / Math.max(img.naturalWidth, img.naturalHeight));
      c.width = Math.max(1, Math.floor(img.naturalWidth * scale));
      c.height = Math.max(1, Math.floor(img.naturalHeight * scale));
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, c.width, c.height);
        const pixels = ctx.getImageData(0, 0, c.width, c.height).data;
        const buckets = new Map<string, { r: number; g: number; b: number; count: number }>();
        for (let i = 0; i < pixels.length; i += 16) {
          if (pixels[i + 3] < 128) continue;
          const rq = Math.round(pixels[i] / 24) * 24;
          const gq = Math.round(pixels[i + 1] / 24) * 24;
          const bq = Math.round(pixels[i + 2] / 24) * 24;
          const key = `${rq},${gq},${bq}`;
          const cur = buckets.get(key) || { r: 0, g: 0, b: 0, count: 0 };
          cur.r += pixels[i];
          cur.g += pixels[i + 1];
          cur.b += pixels[i + 2];
          cur.count += 1;
          buckets.set(key, cur);
        }
        const top = Array.from(buckets.values())
          .sort((a, b) => b.count - a.count)
          .slice(0, 8)
          .map((b) =>
            rgbToHex(
              Math.round(b.r / b.count),
              Math.round(b.g / b.count),
              Math.round(b.b / b.count)
            )
          );
        setPalette(top);
      }
    } catch {
      setError('Unsupported or corrupted image file.');
    }
  };

  const cssVars = palette.map((hex, i) => `  --color-${i + 1}: ${hex};`).join('\n');

  return (
    <div className="space-y-5">
      <UploadBox
        label={srcFile ? srcFile.name : 'Upload Any Image to Extract Dominant Colors'}
        onFile={handleUpload}
      />

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      {palette.length > 0 && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {palette.map((hex) => (
              <button
                key={hex}
                onClick={() => copyText(hex, hex)}
                className="bg-surface-subtle border border-border hover:border-indigo-500 rounded-2xl overflow-hidden text-left transition"
              >
                <div className="h-20 w-full" style={{ backgroundColor: hex }} />
                <div className="p-3 flex items-center justify-between text-xs font-mono">
                  <span className="text-foreground">{hex.toUpperCase()}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {copied === hex ? 'Copied!' : 'Copy'}
                  </span>
                </div>
              </button>
            ))}
          </div>
          <div className="bg-surface-subtle border border-border rounded-2xl p-4 flex items-start justify-between gap-3">
            <pre className="text-xs font-mono text-indigo-600 dark:text-indigo-400">{`:root {\n${cssVars}\n}`}</pre>
            <CopyBtn
              copied={copied === 'vars'}
              onClick={() => copyText(`:root {\n${cssVars}\n}`, 'vars')}
            />
          </div>
        </>
      )}
    </div>
  );
}
