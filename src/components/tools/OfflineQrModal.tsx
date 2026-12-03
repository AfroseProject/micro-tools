'use client';

import { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { buildSharedStateUrl } from '@/lib/urlState';
import { recordToolEvent } from '@/lib/toolAnalytics';
import { QrCode, X, Download, Copy, Check, AlertCircle, WifiOff } from 'lucide-react';

const MAX_QR_CHARS = 1800;

interface OfflineQrModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  name: string;
}

export default function OfflineQrModal({
  open,
  onClose,
  slug,
  name,
}: OfflineQrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [stateUrl, setStateUrl] = useState<string | null>(null);
  const [fieldCount, setFieldCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    setQrDataUrl(null);
    setStateUrl(null);
    setError(null);
    setCopied(false);

    const result = buildSharedStateUrl(slug);
    setFieldCount(result.fieldCount);

    if (!result.url) {
      setError(result.error || 'Could not encode tool state for QR sharing.');
      return;
    }

    let finalUrl = result.url;
    const isLocalOrigin =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1' ||
      window.location.origin === 'null';

    if (isLocalOrigin) {
      const configuredProd = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');
      if (configuredProd && configuredProd.startsWith('https://')) {
        finalUrl = finalUrl.replace(window.location.origin, configuredProd);
      } else {
        setStateUrl(finalUrl);
        setError(
          'Phones cannot open http://localhost URLs. Deploy to your Vercel HTTPS URL (or open this page using your PC LAN IP on the same Wi-Fi) before scanning from mobile.'
        );
        return;
      }
    }

    setStateUrl(finalUrl);

    if (finalUrl.length > MAX_QR_CHARS) {
      setError(
        `This state is ${finalUrl.length.toLocaleString()} characters—too dense for reliable camera scanning (limit: ${MAX_QR_CHARS.toLocaleString()}). Copy the link below and send via Quick Share or AirDrop instead.`
      );
      return;
    }

    let cancelled = false;
    QRCode.toDataURL(finalUrl, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#020617', light: '#ffffff' },
    })
      .then((dataUrl) => {
        if (!cancelled) {
          setQrDataUrl(dataUrl);
          recordToolEvent(slug, 'shares');
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError('Failed to render QR code for the current state.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, slug]);

  if (!open) return null;

  const handleCopyFallback = async () => {
    if (!stateUrl) return;
    await navigator.clipboard.writeText(stateUrl);
    recordToolEvent(slug, 'shares');
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-slate-900 border border-slate-700/90 rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <QrCode className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Offline QR State Transfer</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close QR modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-center">
          {error ? (
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs p-4 rounded-2xl text-left flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : qrDataUrl ? (
            <div className="space-y-3">
              <div className="bg-white p-3 rounded-2xl inline-block shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrDataUrl}
                  alt={`Offline QR state for ${name}`}
                  className="w-60 h-60 block"
                />
              </div>
              <div className="text-xs text-slate-300 font-medium">
                Scan with another phone or tablet to restore{' '}
                <strong className="text-white">{fieldCount}</strong> field(s) instantly.
              </div>
            </div>
          ) : (
            <div className="py-12 text-xs text-slate-400">Encoding local state...</div>
          )}

          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-[11px] text-slate-400 text-left flex items-start gap-2">
            <WifiOff className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
            <span>
              Works device-to-device with zero internet as long as the receiving browser has visited this tool once before going offline.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {stateUrl && (
              <button
                type="button"
                onClick={handleCopyFallback}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white transition"
              >
                {copied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copied ? 'State Link Copied' : 'Copy #qt= Link'}
              </button>
            )}

            {qrDataUrl && (
              <a
                href={qrDataUrl}
                download={`${slug}-state-qr.png`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
              >
                <Download className="w-3.5 h-3.5" /> Save QR PNG
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}