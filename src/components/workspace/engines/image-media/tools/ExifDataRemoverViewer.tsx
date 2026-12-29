'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import {
  downloadBlob,
  extractJpegExifSummary,
  formatBytes,
  loadImageElement,
  UploadBox,
  useObjectUrl,
} from '../shared';

export default function ExifDataRemoverViewer() {
  const { url: srcUrl, setFromBlob: setSrcBlob } = useObjectUrl();
  const [srcFile, setSrcFile] = useState<File | null>(null);
  const [exifInfo, setExifInfo] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    const url = setSrcBlob(file);
    if (!url) return;
    try {
      const img = await loadImageElement(url);
      setSrcFile(file);
      const summary = extractJpegExifSummary(await file.arrayBuffer());
      summary['File Name'] = file.name;
      summary['Original Size'] = formatBytes(file.size);
      summary['Dimensions'] = `${img.naturalWidth} × ${img.naturalHeight} px`;
      setExifInfo(summary);
    } catch {
      setError('Unsupported or corrupted image file.');
    }
  };

  const stripAndDownload = async () => {
    if (!srcUrl || !srcFile) return;
    const img = await loadImageElement(srcUrl);
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0);
    const mime = srcFile.type === 'image/png' ? 'image/png' : 'image/jpeg';
    c.toBlob(
      (blob) => {
        if (blob) downloadBlob(blob, `clean-no-exif-${srcFile.name}`);
      },
      mime,
      0.95
    );
  };

  return (
    <div className="space-y-5">
      <UploadBox
        label={srcFile ? srcFile.name : 'Upload Photo (JPG/PNG) to Inspect & Wipe EXIF'}
        onFile={handleUpload}
      />

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      {Object.keys(exifInfo).length > 0 && (
        <div className="bg-surface-subtle border border-border rounded-2xl p-4 space-y-2 text-xs">
          {Object.entries(exifInfo).map(([k, v]) => (
            <div key={k} className="flex flex-col sm:flex-row sm:justify-between border-b border-slate-900 pb-1.5">
              <span className="text-muted-foreground font-semibold">{k}</span>
              <span className="font-mono text-foreground break-all">{v}</span>
            </div>
          ))}
        </div>
      )}

      <button
        onClick={stripAndDownload}
        disabled={!srcUrl}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white"
      >
        <Download className="w-4 h-4" /> Strip All EXIF / GPS Data &amp; Download Clean Copy
      </button>
    </div>
  );
}
