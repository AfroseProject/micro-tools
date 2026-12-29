'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import { downloadBlob, loadImageElement, useObjectUrl } from '../shared';

export default function MemeGeneratorTextOverlay() {
  const { url: memeSrc, setFromBlob: setMemeBlob } = useObjectUrl();
  const [topText, setTopText] = useState('WHEN IT RUNS');
  const [bottomText, setBottomText] = useState('100% CLIENT-SIDE');
  const [memeFontSize, setMemeFontSize] = useState(44);
  const memeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!memeSrc || !memeCanvasRef.current) return;
    let active = true;
    loadImageElement(memeSrc).then((img) => {
      if (!active || !memeCanvasRef.current) return;
      const c = memeCanvasRef.current;
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const scaleFactor = Math.max(0.6, c.width / 700);
      const px = Math.round(memeFontSize * scaleFactor);
      ctx.font = `900 ${px}px Impact, "Arial Black", sans-serif`;
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = Math.max(3, Math.round(px / 10));
      ctx.textAlign = 'center';

      if (topText.trim()) {
        ctx.textBaseline = 'top';
        const t = topText.toUpperCase();
        ctx.strokeText(t, c.width / 2, 16, c.width - 32);
        ctx.fillText(t, c.width / 2, 16, c.width - 32);
      }
      if (bottomText.trim()) {
        ctx.textBaseline = 'bottom';
        const b = bottomText.toUpperCase();
        ctx.strokeText(b, c.width / 2, c.height - 16, c.width - 32);
        ctx.fillText(b, c.width / 2, c.height - 16, c.width - 32);
      }
    });
    return () => {
      active = false;
    };
  }, [memeSrc, topText, bottomText, memeFontSize]);

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-7 cursor-pointer bg-surface-subtle/60">
        <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">Upload Base Meme Image</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setMemeBlob(f);
          }}
          className="hidden"
        />
      </label>

      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <input
          value={topText}
          onChange={(e) => setTopText(e.target.value)}
          placeholder="TOP TEXT"
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-foreground"
        />
        <input
          value={bottomText}
          onChange={(e) => setBottomText(e.target.value)}
          placeholder="BOTTOM TEXT"
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-foreground"
        />
        <label className="flex items-center gap-2 text-muted-foreground">
          Font: {memeFontSize}px
          <input
            type="range"
            min={20}
            max={90}
            value={memeFontSize}
            onChange={(e) => setMemeFontSize(Number(e.target.value))}
            className="flex-1 accent-indigo-500"
          />
        </label>
      </div>

      {memeSrc && (
        <div className="space-y-3">
          <canvas
            ref={memeCanvasRef}
            className="max-h-96 max-w-full rounded-2xl border border-border mx-auto"
          />
          <button
            onClick={() =>
              memeCanvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, 'meme.png'),
                'image/png'
              )
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download Meme PNG
          </button>
        </div>
      )}
    </div>
  );
}
