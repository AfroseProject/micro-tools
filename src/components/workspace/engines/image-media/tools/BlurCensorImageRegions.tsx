'use client';

import { useEffect, useRef, useState } from 'react';
import { Download, Undo2, Upload } from 'lucide-react';
import { downloadBlob, loadImageElement, useObjectUrl } from '../shared';

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export default function BlurCensorImageRegions() {
  const { url: censorSrc, setFromBlob: setCensorBlob } = useObjectUrl();
  const [censorStyle, setCensorStyle] = useState<'pixelate' | 'blackout'>('pixelate');
  const [censorBoxes, setCensorBoxes] = useState<RectBox[]>([]);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const censorCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!censorSrc || !censorCanvasRef.current) return;
    let active = true;
    loadImageElement(censorSrc).then((img) => {
      if (!active || !censorCanvasRef.current) return;
      const c = censorCanvasRef.current;
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);

      for (const box of censorBoxes) {
        const bx = Math.max(0, Math.floor(Math.min(box.x, box.x + box.w)));
        const by = Math.max(0, Math.floor(Math.min(box.y, box.y + box.h)));
        const bw = Math.max(2, Math.floor(Math.abs(box.w)));
        const bh = Math.max(2, Math.floor(Math.abs(box.h)));

        if (censorStyle === 'blackout') {
          ctx.fillStyle = '#000000';
          ctx.fillRect(bx, by, bw, bh);
        } else {
          const block = Math.max(8, Math.round(Math.min(bw, bh) / 6));
          for (let y = by; y < by + bh; y += block) {
            for (let x = bx; x < bx + bw; x += block) {
              const px = ctx.getImageData(
                Math.min(c.width - 1, x),
                Math.min(c.height - 1, y),
                1,
                1
              ).data;
              ctx.fillStyle = `rgb(${px[0]},${px[1]},${px[2]})`;
              ctx.fillRect(x, y, Math.min(block, by + bh - y ? block : 1), Math.min(block, by + bh - y));
            }
          }
        }
      }
    });
    return () => {
      active = false;
    };
  }, [censorSrc, censorBoxes, censorStyle]);

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const c = censorCanvasRef.current!;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-7 cursor-pointer bg-surface-subtle/60">
        <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">Upload Screenshot to Redact</span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setCensorBlob(f);
              setCensorBoxes([]);
            }
          }}
          className="hidden"
        />
      </label>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <button
          onClick={() => setCensorStyle('pixelate')}
          className={`px-3.5 py-2 rounded-xl font-semibold ${
            censorStyle === 'pixelate'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Pixelate Mosaic
        </button>
        <button
          onClick={() => setCensorStyle('blackout')}
          className={`px-3.5 py-2 rounded-xl font-semibold ${
            censorStyle === 'blackout'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Solid Blackout
        </button>
        <button
          onClick={() => setCensorBoxes((prev) => prev.slice(0, -1))}
          disabled={censorBoxes.length === 0}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface-subtle border border-border-strong text-foreground disabled:opacity-50"
        >
          <Undo2 className="w-3.5 h-3.5" /> Undo
        </button>
        {censorSrc && (
          <button
            onClick={() =>
              censorCanvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, 'redacted-screenshot.png'),
                'image/png'
              )
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 font-semibold text-white"
          >
            <Download className="w-3.5 h-3.5" /> Download Redacted PNG
          </button>
        )}
      </div>

      {censorSrc && (
        <div className="space-y-2">
          <p className="text-[11px] text-muted-foreground">
            Click and drag across any sensitive region on the image to permanently censor it.
          </p>
          <canvas
            ref={censorCanvasRef}
            onMouseDown={(e) => setDragStart(getCanvasCoords(e))}
            onMouseUp={(e) => {
              if (!dragStart) return;
              const end = getCanvasCoords(e);
              setCensorBoxes((prev) => [
                ...prev,
                {
                  x: dragStart.x,
                  y: dragStart.y,
                  w: end.x - dragStart.x,
                  h: end.y - dragStart.y,
                },
              ]);
              setDragStart(null);
            }}
            className="max-h-96 max-w-full rounded-2xl border border-border mx-auto cursor-crosshair select-none"
          />
        </div>
      )}
    </div>
  );
}
