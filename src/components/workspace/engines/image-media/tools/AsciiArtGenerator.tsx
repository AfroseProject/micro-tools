'use client';

import { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { CopyBtn, loadImageElement, useCopyKey, useObjectUrl } from '../shared';

export default function AsciiArtGenerator() {
  const { copied, copyText } = useCopyKey();
  const [asciiWidth, setAsciiWidth] = useState(90);
  const [asciiInvert, setAsciiInvert] = useState(false);
  const [asciiOutput, setAsciiOutput] = useState('');
  const { url: asciiSrc, setFromBlob: setAsciiBlob } = useObjectUrl();

  useEffect(() => {
    if (!asciiSrc) return;
    let active = true;
    const ramp = asciiInvert ? ' .:-=+*#%@' : '@%#*+=-:. ';
    loadImageElement(asciiSrc).then((img) => {
      if (!active) return;
      const w = Math.max(20, Math.min(180, asciiWidth));
      const h = Math.max(10, Math.round((img.naturalHeight / img.naturalWidth) * w * 0.5));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const lines: string[] = [];
      for (let y = 0; y < h; y++) {
        let row = '';
        for (let x = 0; x < w; x++) {
          const i = (y * w + x) * 4;
          const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
          const idx = Math.min(ramp.length - 1, Math.floor(lum * ramp.length));
          row += ramp[idx];
        }
        lines.push(row);
      }
      setAsciiOutput(lines.join('\n'));
    });
    return () => {
      active = false;
    };
  }, [asciiSrc, asciiWidth, asciiInvert]);

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-indigo-500/60 rounded-2xl p-7 cursor-pointer bg-surface-subtle/60">
        <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">Upload Image to Convert to ASCII Art</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setAsciiBlob(f);
          }}
          className="hidden"
        />
      </label>

      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="flex items-center gap-2 text-muted-foreground">
          Columns: {asciiWidth}
          <input
            type="range"
            min={30}
            max={150}
            value={asciiWidth}
            onChange={(e) => setAsciiWidth(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </label>
        <label className="flex items-center gap-2 text-muted-foreground">
          <input
            type="checkbox"
            checked={asciiInvert}
            onChange={(e) => setAsciiInvert(e.target.checked)}
            className="accent-indigo-500"
          />
          Invert Brightness
        </label>
        {asciiOutput && <CopyBtn copied={copied === 'ascii'} onClick={() => copyText(asciiOutput, 'ascii')} />}
      </div>

      {asciiOutput && (
        <pre className="bg-surface-subtle border border-border rounded-2xl p-4 text-[7px] sm:text-[9px] leading-none font-mono text-emerald-400 overflow-auto max-h-96">
          {asciiOutput}
        </pre>
      )}
    </div>
  );
}
