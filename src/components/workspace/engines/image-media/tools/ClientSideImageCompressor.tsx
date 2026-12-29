'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { formatBytes, loadImageElement, UploadBox, useObjectUrl } from '../shared';

export default function ClientSideImageCompressor() {
  const { url: srcUrl, setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const { url: outUrl, setFromBlob: setOutBlob } = useObjectUrl();
  const [outSize, setOutSize] = useState<number>(0);
  const [quality, setQuality] = useState(0.82);
  const [compFormat, setCompFormat] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [maxWidth, setMaxWidth] = useState(1920);
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setOutBlob(null);
    setOutSize(0);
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

  const compressNow = async () => {
    if (!srcUrl) return;
    const img = await loadImageElement(srcUrl);
    const scale = Math.min(1, maxWidth / Math.max(1, img.naturalWidth));
    const c = document.createElement('canvas');
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    const ctx = c.getContext('2d');
    if (!ctx) return;
    if (compFormat === 'image/jpeg') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(
      (blob) => {
        if (!blob) return;
        setOutSize(blob.size);
        setOutBlob(blob);
      },
      compFormat,
      quality
    );
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={srcFile ? `${srcFile.name} (${formatBytes(srcFile.size)})` : 'Upload Image to Compress'}
        onFile={handleUpload}
      />
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}
      <div className="grid sm:grid-cols-3 gap-4 text-xs items-end">
        <div>
          <label className="block text-muted-foreground mb-1">Output Format</label>
          <select
            value={compFormat}
            onChange={(e) => setCompFormat(e.target.value as 'image/jpeg' | 'image/webp')}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
          >
            <option value="image/jpeg">JPEG</option>
            <option value="image/webp">WEBP (Best Compression)</option>
          </select>
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Quality ({Math.round(quality * 100)}%)</label>
          <input
            type="range"
            min={0.1}
            max={0.95}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Max Width (px)</label>
          <input
            type="number"
            min={200}
            max={4096}
            value={maxWidth}
            onChange={(e) => setMaxWidth(Number(e.target.value) || 1920)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground font-mono"
          />
        </div>
      </div>
      <button
        onClick={compressNow}
        disabled={!srcUrl}
        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
      >
        Compress Image
      </button>

      {outUrl && srcFile && (
        <div className="bg-surface-subtle border border-border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-mono text-emerald-400">
            Original: {formatBytes(srcFile.size)} → Compressed: {formatBytes(outSize)} (
            {Math.max(0, Math.round((1 - outSize / srcFile.size) * 100))}% reduction)
          </span>
          <a
            href={outUrl}
            download={`compressed.${compFormat === 'image/webp' ? 'webp' : 'jpg'}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> Download Compressed
          </a>
        </div>
      )}
    </div>
  );
}
