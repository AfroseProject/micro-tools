'use client';

import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Download } from 'lucide-react';
import { downloadFile } from '../shared';

// #98 QR Code Generator & Customizer
export default function QrCodeGenerator() {
  const [qrInput, setQrInput] = useState('https://quicktools.example.com');
  const [qrFg, setQrFg] = useState('#0f172a');
  const [qrBg, setQrBg] = useState('#ffffff');
  const [qrSize, setQrSize] = useState(280);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');

  useEffect(() => {
    if (!qrInput.trim()) {
      setQrDataUrl('');
      setQrSvg('');
      return;
    }

    let active = true;
    const clampedSize = Math.min(1024, Math.max(128, qrSize));

    QRCode.toDataURL(qrInput, {
      width: clampedSize,
      margin: 2,
      color: { dark: qrFg, light: qrBg },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    QRCode.toString(qrInput, {
      type: 'svg',
      width: clampedSize,
      margin: 2,
      color: { dark: qrFg, light: qrBg },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {
        if (active) setQrSvg('');
      });

    return () => {
      active = false;
    };
  }, [qrInput, qrFg, qrBg, qrSize]);

  return (
    <div className="grid md:grid-cols-2 gap-6 items-start">
      <div className="space-y-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">URL or Text Content</label>
          <textarea
            rows={3}
            value={qrInput}
            onChange={(e) => setQrInput(e.target.value)}
            className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl p-3 text-sm text-foreground focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Foreground</label>
            <input
              type="color"
              value={qrFg}
              onChange={(e) => setQrFg(e.target.value)}
              className="w-full h-10 rounded-lg bg-surface-subtle border border-border cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Background</label>
            <input
              type="color"
              value={qrBg}
              onChange={(e) => setQrBg(e.target.value)}
              className="w-full h-10 rounded-lg bg-surface-subtle border border-border cursor-pointer"
            />
          </div>
          <div>
            <label className="block text-xs text-muted-foreground mb-1">Size ({qrSize}px)</label>
            <input
              type="number"
              min={128}
              max={1024}
              step={32}
              value={qrSize}
              onChange={(e) => setQrSize(Number(e.target.value) || 280)}
              className="w-full h-10 bg-surface-subtle border border-border rounded-lg px-2 text-xs text-foreground"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download="qrcode.png"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
            >
              <Download className="w-3.5 h-3.5" /> Download PNG
            </a>
          )}
          {qrSvg && (
            <button
              onClick={() => downloadFile(qrSvg, 'qrcode.svg', 'image/svg+xml')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border text-xs font-semibold text-foreground transition"
            >
              <Download className="w-3.5 h-3.5" /> Download SVG
            </button>
          )}
        </div>
      </div>

      <div className="bg-surface-subtle border border-border rounded-2xl p-6 flex items-center justify-center min-h-[260px]">
        {qrDataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={qrDataUrl} alt="Generated QR Code" className="rounded-xl max-w-full" />
        ) : (
          <span className="text-xs text-muted-foreground">Enter text to render QR code</span>
        )}
      </div>
    </div>
  );
}
