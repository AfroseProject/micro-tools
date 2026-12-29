'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { formatBytes, loadImageElement, UploadBox, useObjectUrl } from '../shared';

export default function JpgPngToWebpConverter() {
  const { url: srcUrl, setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const { url: outUrl, setFromBlob: setOutBlob } = useObjectUrl();
  const [outSize, setOutSize] = useState<number>(0);
  const [quality, setQuality] = useState(0.82);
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

  const convertToWebp = async () => {
    if (!srcUrl) return;
    const img = await loadImageElement(srcUrl);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    c.toBlob(
      (blob) => {
        if (!blob) return;
        setOutSize(blob.size);
        setOutBlob(blob);
      },
      'image/webp',
      quality
    );
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={srcFile ? `${srcFile.name} (${formatBytes(srcFile.size)})` : 'Upload JPG or PNG Image'}
        onFile={handleUpload}
      />
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <label className="flex items-center gap-2 text-muted-foreground">
          WEBP Quality: {Math.round(quality * 100)}%
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={quality}
            onChange={(e) => setQuality(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </label>
        <button
          onClick={convertToWebp}
          disabled={!srcUrl}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
        >
          Convert to WEBP
        </button>
      </div>
      {outUrl && srcFile && (
        <div className="bg-surface-subtle border border-border rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-emerald-400 font-mono">
              {formatBytes(srcFile.size)} → {formatBytes(outSize)} (
              {Math.max(0, Math.round((1 - outSize / srcFile.size) * 100))}% smaller)
            </span>
            <a
              href={outUrl}
              download={`${srcFile.name.replace(/\.[^.]+$/, '')}.webp`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white font-semibold"
            >
              <Download className="w-3.5 h-3.5" /> Download WEBP
            </a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={outUrl} alt="WEBP preview" className="max-h-64 rounded-xl mx-auto" />
        </div>
      )}
    </div>
  );
}
