'use client';

import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadBlob, loadImageElement, UploadBox, useObjectUrl } from '../shared';

const RESIZE_PRESETS = [
  { label: 'Instagram Square (1080×1080)', w: 1080, h: 1080 },
  { label: 'YouTube / HD (1280×720)', w: 1280, h: 720 },
  { label: 'OG Social Card (1200×630)', w: 1200, h: 630 },
  { label: 'Story / Reel (1080×1920)', w: 1080, h: 1920 },
];

export default function ImageResizerCropTool() {
  const { url: srcUrl, setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const [origDims, setOrigDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [targetW, setTargetW] = useState(800);
  const [targetH, setTargetH] = useState(800);
  const [fitMode, setFitMode] = useState<'cover' | 'contain'>('cover');
  const [error, setError] = useState<string | null>(null);
  const resizeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const url = setSrcBlob(file);
    if (!url) return;
    try {
      const img = await loadImageElement(url);
      setSrcFile(file);
      setOrigDims({ w: img.naturalWidth, h: img.naturalHeight });
      setTargetW(img.naturalWidth);
      setTargetH(img.naturalHeight);
    } catch {
      setSrcBlob(null);
      setError('Unsupported or corrupted image file.');
    }
  };

  useEffect(() => {
    if (!srcUrl || !resizeCanvasRef.current) return;
    let active = true;
    loadImageElement(srcUrl).then((img) => {
      if (!active || !resizeCanvasRef.current) return;
      const w = Math.max(16, Math.min(4096, targetW));
      const h = Math.max(16, Math.min(4096, targetH));
      const canvas = resizeCanvasRef.current;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);

      if (fitMode === 'cover') {
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        ctx.drawImage(img, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
      } else {
        const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
        const drawW = img.naturalWidth * scale;
        const drawH = img.naturalHeight * scale;
        ctx.drawImage(img, (w - drawW) / 2, (h - drawH) / 2, drawW, drawH);
      }
    });
    return () => {
      active = false;
    };
  }, [srcUrl, targetW, targetH, fitMode]);

  return (
    <div className="space-y-5">
      <UploadBox
        label={
          srcFile ? `${srcFile.name} (${origDims.w}×${origDims.h})` : 'Upload Image to Resize / Crop'
        }
        onFile={handleUpload}
      />

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {RESIZE_PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => {
              setTargetW(p.w);
              setTargetH(p.h);
            }}
            className="px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-indigo-600 border border-border text-xs text-muted-foreground hover:text-foreground transition"
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">Width (px)</label>
          <input
            type="number"
            min={16}
            max={4096}
            value={targetW}
            onChange={(e) => setTargetW(Number(e.target.value) || 800)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground font-mono"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Height (px)</label>
          <input
            type="number"
            min={16}
            max={4096}
            value={targetH}
            onChange={(e) => setTargetH(Number(e.target.value) || 800)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground font-mono"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Fit Mode</label>
          <select
            value={fitMode}
            onChange={(e) => setFitMode(e.target.value as 'cover' | 'contain')}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
          >
            <option value="cover">Center Crop (Fill Aspect Ratio)</option>
            <option value="contain">Fit Inside (No Cropping)</option>
          </select>
        </div>
      </div>

      {srcUrl && (
        <div className="space-y-3">
          <canvas
            ref={resizeCanvasRef}
            className="max-h-72 max-w-full rounded-2xl border border-border mx-auto"
          />
          <button
            onClick={() =>
              resizeCanvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, `resized-${targetW}x${targetH}.png`),
                'image/png'
              )
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download Resized PNG
          </button>
        </div>
      )}
    </div>
  );
}
