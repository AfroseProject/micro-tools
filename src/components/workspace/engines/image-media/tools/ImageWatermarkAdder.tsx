'use client';

import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { downloadBlob, loadImageElement, Slider, UploadBox, useObjectUrl } from '../shared';

export default function ImageWatermarkAdder() {
  const { url: srcUrl, setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const [wmText, setWmText] = useState('© QuickTools');
  const [wmColor, setWmColor] = useState('#ffffff');
  const [wmOpacity, setWmOpacity] = useState(0.65);
  const [wmSize, setWmSize] = useState(36);
  const [wmPos, setWmPos] = useState<'bottom-right' | 'center' | 'tiled'>('bottom-right');
  const [error, setError] = useState<string | null>(null);
  const wmCanvasRef = useRef<HTMLCanvasElement | null>(null);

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
    if (!srcUrl || !wmCanvasRef.current) return;
    let active = true;
    loadImageElement(srcUrl).then((img) => {
      if (!active || !wmCanvasRef.current) return;
      const canvas = wmCanvasRef.current;
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      ctx.save();
      ctx.globalAlpha = wmOpacity;
      ctx.fillStyle = wmColor;
      ctx.font = `bold ${wmSize}px sans-serif`;
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 6;

      if (wmPos === 'bottom-right') {
        ctx.textAlign = 'right';
        ctx.textBaseline = 'bottom';
        ctx.fillText(wmText, canvas.width - 24, canvas.height - 20);
      } else if (wmPos === 'center') {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(wmText, canvas.width / 2, canvas.height / 2);
      } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const stepX = Math.max(180, wmSize * 6);
        const stepY = Math.max(120, wmSize * 3.5);
        for (let y = 0; y < canvas.height + stepY; y += stepY) {
          for (let x = 0; x < canvas.width + stepX; x += stepX) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(-Math.PI / 6);
            ctx.fillText(wmText, 0, 0);
            ctx.restore();
          }
        }
      }
      ctx.restore();
    });
    return () => {
      active = false;
    };
  }, [srcUrl, wmText, wmColor, wmOpacity, wmSize, wmPos]);

  return (
    <div className="space-y-5">
      <UploadBox
        label={srcFile ? srcFile.name : 'Upload Image to Watermark'}
        onFile={handleUpload}
      />

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <input
          value={wmText}
          onChange={(e) => setWmText(e.target.value)}
          placeholder="Watermark text"
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
        />
        <select
          value={wmPos}
          onChange={(e) => setWmPos(e.target.value as 'bottom-right' | 'center' | 'tiled')}
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
        >
          <option value="bottom-right">Bottom Right</option>
          <option value="center">Center</option>
          <option value="tiled">Diagonal Tiled</option>
        </select>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={wmColor}
            onChange={(e) => setWmColor(e.target.value)}
            className="h-9 w-12 rounded-lg bg-surface-subtle border border-border"
          />
          <input
            type="range"
            min={14}
            max={96}
            value={wmSize}
            onChange={(e) => setWmSize(Number(e.target.value))}
            className="flex-1 accent-indigo-500"
          />
        </div>
        <Slider
          label={`Opacity ${Math.round(wmOpacity * 100)}%`}
          val={wmOpacity}
          min={0.1}
          max={1}
          step={0.05}
          onChange={setWmOpacity}
        />
      </div>

      {srcUrl && (
        <div className="space-y-3">
          <canvas
            ref={wmCanvasRef}
            className="max-h-80 max-w-full rounded-2xl border border-border mx-auto"
          />
          <button
            onClick={() =>
              wmCanvasRef.current?.toBlob(
                (b) => b && downloadBlob(b, 'watermarked-image.png'),
                'image/png'
              )
            }
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
          >
            <Download className="w-4 h-4" /> Download Watermarked PNG
          </button>
        </div>
      )}
    </div>
  );
}
