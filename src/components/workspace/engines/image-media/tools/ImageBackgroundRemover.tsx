'use client';

import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadBlob, hexToRgb, loadImageElement, rgbToHex, UploadBox, useObjectUrl } from '../shared';

export default function ImageBackgroundRemover() {
  const { url: srcUrl, setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [bgTolerance, setBgTolerance] = useState(42);
  const [error, setError] = useState<string | null>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);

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

  useEffect(() => {
    if (!srcUrl || !bgCanvasRef.current) return;
    let active = true;
    loadImageElement(srcUrl).then((img) => {
      if (!active || !bgCanvasRef.current) return;
      const canvas = bgCanvasRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      const [tr, tg, tb] = hexToRgb(bgColor);
      const maxDist = bgTolerance * 2.55;

      for (let i = 0; i < data.length; i += 4) {
        const dr = data[i] - tr;
        const dg = data[i + 1] - tg;
        const db = data[i + 2] - tb;
        const dist = Math.sqrt(dr * dr + dg * dg + db * db);
        if (dist <= maxDist) {
          data[i + 3] = 0;
        } else if (dist <= maxDist + 24) {
          const factor = (dist - maxDist) / 24;
          data[i + 3] = Math.round(data[i + 3] * factor);
        }
      }
      ctx.putImageData(imageData, 0, 0);
    });
    return () => {
      active = false;
    };
  }, [srcUrl, bgColor, bgTolerance]);

  const pickColorFromCanvas = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = bgCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const px = ctx.getImageData(x, y, 1, 1).data;
    if (px[3] > 0) setBgColor(rgbToHex(px[0], px[1], px[2]));
  };

  const downloadCutout = () => {
    if (!bgCanvasRef.current) return;
    bgCanvasRef.current.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'background-removed.png');
    }, 'image/png');
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={srcFile ? srcFile.name : 'Upload Logo or Product Photo (Solid Background)'}
        onFile={handleUpload}
      />

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-4 items-center text-xs">
        <div className="flex items-center gap-3">
          <label className="text-muted-foreground">Target BG Color</label>
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className="h-9 w-14 rounded-lg bg-surface-subtle border border-border cursor-pointer"
          />
          <span className="font-mono text-muted-foreground">{bgColor}</span>
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Tolerance: {bgTolerance}%</label>
          <input
            type="range"
            min={5}
            max={90}
            value={bgTolerance}
            onChange={(e) => setBgTolerance(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
        <button
          onClick={downloadCutout}
          disabled={!srcUrl}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
        >
          <Download className="w-4 h-4" /> Download Transparent PNG
        </button>
      </div>

      {srcUrl && (
        <div className="space-y-2">
          <p className="text-[11px] text-muted-foreground">
            Tip: Click any background pixel on the preview below to sample its exact color.
          </p>
          <div
            className="rounded-2xl p-4 border border-border flex justify-center overflow-auto"
            style={{
              backgroundImage:
                'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)',
              backgroundSize: '20px 20px',
              backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
            }}
          >
            <canvas
              ref={bgCanvasRef}
              onClick={pickColorFromCanvas}
              className="max-h-80 max-w-full cursor-crosshair rounded-lg"
            />
          </div>
        </div>
      )}
    </div>
  );
}
