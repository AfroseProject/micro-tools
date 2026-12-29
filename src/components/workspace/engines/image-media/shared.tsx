'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FileDropzone } from '@/components/ui/FileDropzone';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
export { downloadBlob } from '@/lib/browser/download-blob';
export { downloadBytes } from '@/lib/pdf/pdf-helpers';
export { useObjectUrl } from '@/hooks/useObjectUrl';

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image file.'));
    img.src = src;
  });
}

export function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 255;
  const g = parseInt(clean.slice(2, 4), 16) || 255;
  const b = parseInt(clean.slice(4, 6), 16) || 255;
  return [r, g, b];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function extractJpegExifSummary(buffer: ArrayBuffer): Record<string, string> {
  const view = new DataView(buffer);
  const info: Record<string, string> = {};
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) {
    info.Format = 'Non-JPEG image (no standard JPEG EXIF APP1 block)';
    return info;
  }

  let offset = 2;
  let foundApp1 = false;
  while (offset + 4 < view.byteLength) {
    const marker = view.getUint16(offset);
    offset += 2;
    if (marker === 0xffda || marker === 0xffd9) break;
    const size = view.getUint16(offset);
    if (marker === 0xffe1 && offset + size <= view.byteLength) {
      foundApp1 = true;
      const bytes = new Uint8Array(buffer, offset + 2, Math.max(0, size - 2));
      const ascii = new TextDecoder('latin1').decode(bytes);
      info['EXIF APP1 Block'] = `Detected (${size} bytes)`;
      if (/GPS/i.test(ascii)) info['GPS Metadata'] = 'Potential GPS tags detected';
      const dateMatch = ascii.match(/\d{4}:\d{2}:\d{2}\s+\d{2}:\d{2}:\d{2}/);
      if (dateMatch) info['Timestamp'] = dateMatch[0];
      const strings = ascii
        .replace(/[^\x20-\x7E]+/g, '\n')
        .split('\n')
        .map((s) => s.trim())
        .filter((s) => s.length >= 4 && s.length <= 42 && /[A-Za-z]{3}/.test(s));
      const uniqueStrings = Array.from(new Set(strings)).slice(0, 6);
      if (uniqueStrings.length > 0) {
        info['Detected Strings'] = uniqueStrings.join(' • ');
      }
      break;
    }
    offset += size;
  }

  if (!foundApp1) {
    info['EXIF APP1 Block'] = 'None detected (clean JPEG)';
  }
  return info;
}

export function useCopyKey() {
  const [copied, setCopied] = useState<string | null>(null);

  const copyText = async (val: string, key = 'main') => {
    if (!val) return;
    const ok = await copyToClipboard(val);
    if (!ok) return;
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return { copied, copyText };
}

export function UploadBox({
  label,
  onFile,
}: {
  label: string;
  onFile: (file: File | undefined) => void;
}) {
  return (
    <FileDropzone
      label={label}
      accept="image/*"
      hint="Zero uploads — processed locally via Canvas API"
      onFiles={(files) => onFile(files[0])}
    />
  );
}

export function Slider({
  label,
  val,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string;
  val: number;
  min: number;
  max: number;
  step?: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <label className="block text-xs text-muted-foreground mb-1.5">{label}</label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={val}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-indigo-500 cursor-pointer"
      />
    </div>
  );
}

export function CopyBtn({ copied, onClick }: { copied: boolean; onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick} className="shrink-0">
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}