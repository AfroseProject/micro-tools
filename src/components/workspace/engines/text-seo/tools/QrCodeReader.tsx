'use client';

import { useState } from 'react';
import { Upload } from 'lucide-react';
import { CopyBtn, useCopyFlag } from '../shared';
import { useObjectUrl } from '@/hooks/useObjectUrl';

interface BarcodeDetectorLike {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue: string }>>;
}

// #99 QR Code Reader / Scanner
export default function QrCodeReader() {
  const [qrScanResult, setQrScanResult] = useState('');
  const [qrScanError, setQrScanError] = useState<string | null>(null);
  const { url: qrPreviewUrl, setFromBlob: setQrPreviewBlob } = useObjectUrl();
  const { copied, copyText } = useCopyFlag();

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setQrScanError(null);
    setQrScanResult('');
    setQrPreviewBlob(file);

    const w = window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => BarcodeDetectorLike;
    };
    if (!w.BarcodeDetector) {
      setQrScanError(
        'Browser BarcodeDetector API is required for local QR decoding (supported in Chrome, Edge, and Android Chrome).'
      );
      return;
    }
    try {
      const bitmap = await createImageBitmap(file);
      const detector = new w.BarcodeDetector({ formats: ['qr_code'] });
      const codes = await detector.detect(bitmap);
      if (codes.length > 0) {
        setQrScanResult(codes[0].rawValue);
      } else {
        setQrScanError('No QR code detected in the uploaded image.');
      }
    } catch {
      setQrScanError('Could not decode image. Ensure it is a clear PNG/JPG QR code.');
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-indigo-500/60 rounded-2xl p-10 cursor-pointer bg-surface-subtle/60 transition">
        <Upload className="w-7 h-7 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">
          Upload QR Code Image (PNG / JPG / WEBP)
        </span>
        <span className="text-xs text-muted-foreground mt-1">
          Decoded 100% locally via BarcodeDetector API
        </span>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleImageUpload(e.target.files?.[0])}
          className="hidden"
        />
      </label>

      {qrPreviewUrl && (
        <div className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrPreviewUrl}
            alt="Uploaded QR preview"
            className="max-h-44 rounded-xl border border-border"
          />
        </div>
      )}

      {qrScanError && (
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 text-xs p-3.5 rounded-xl">
          {qrScanError}
        </div>
      )}

      {qrScanResult && (
        <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-2xl p-4 space-y-2">
          <div className="text-xs font-semibold text-emerald-400">Decoded QR Payload:</div>
          <div className="text-sm font-mono text-foreground break-all">{qrScanResult}</div>
          <CopyBtn copied={copied} onClick={() => copyText(qrScanResult)} />
        </div>
      )}
    </div>
  );
}
