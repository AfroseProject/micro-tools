'use client';

import { useState, useEffect, useRef } from 'react';
import {
  extractWorkspaceCardData,
  renderShareCardCanvas,
  type ExtractedCardData,
} from '@/lib/sharing/share-card';
import { recordToolEvent } from '@/lib/analytics/tool-analytics';
import { downloadBlob } from '@/lib/pdf/pdf-helpers';
import { Download, Copy, Check, X, Sparkles } from 'lucide-react';

interface ShareCardModalProps {
  open: boolean;
  onClose: () => void;
  slug: string;
  name: string;
  category: string;
  description: string;
  tech: string;
}

export default function ShareCardModal({
  open,
  onClose,
  slug,
  name,
  category,
  description,
  tech,
}: ShareCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [headline, setHeadline] = useState(name);
  const [note, setNote] = useState(description);
  const [extracted, setExtracted] = useState<ExtractedCardData>({
    metrics: [],
    swatches: [],
    snippet: '',
  });
  const [copiedImg, setCopiedImg] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setHeadline(name);
    setNote(description);
    setCopyError(null);
    setExtracted(extractWorkspaceCardData());
  }, [open, name, description]);

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const host =
      typeof window !== 'undefined' ? window.location.host : 'quicktools.app';
    renderShareCardCanvas(canvasRef.current, {
      toolName: name,
      category,
      tech,
      headline,
      note,
      metrics: extracted.metrics,
      swatches: extracted.swatches,
      snippet: extracted.snippet,
      siteHost: host,
    });
  }, [open, name, category, tech, headline, note, extracted]);

  if (!open) return null;

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      downloadBlob(blob, `${slug}-quicktools-card.png`);
      recordToolEvent(slug, 'shares');
    }, 'image/png');
  };

  const handleCopyPng = async () => {
    if (!canvasRef.current) return;
    setCopyError(null);
    canvasRef.current.toBlob(async (blob) => {
      if (!blob) return;
      try {
        if (typeof ClipboardItem === 'undefined' || !navigator.clipboard?.write) {
          throw new Error('Clipboard image copy not supported in this browser.');
        }
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        recordToolEvent(slug, 'shares');
        setCopiedImg(true);
        setTimeout(() => setCopiedImg(false), 1800);
      } catch {
        setCopyError('Direct image copy is blocked in this browser—use Download PNG instead.');
      }
    }, 'image/png');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-surface border border-border rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-bold text-foreground">
              Shareable Result Card (1200×630 PNG)
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-surface-subtle"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div className="rounded-2xl overflow-hidden border border-border bg-surface-subtle">
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-muted-foreground mb-1">Card Headline</label>
              <input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-3.5 py-2 text-foreground focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-muted-foreground mb-1">Subtitle / Highlight Note</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-3.5 py-2 text-foreground focus:outline-none"
              />
            </div>
          </div>

          {copyError && (
            <div className="bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs p-3 rounded-xl">
              {copyError}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[11px] text-muted-foreground">
              Rendered 100% locally on HTML5 Canvas • Ready for X, LinkedIn &amp; WhatsApp
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyPng}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-hover border border-border text-xs font-semibold text-foreground transition"
              >
                {copiedImg ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedImg ? 'Image Copied!' : 'Copy Image'}
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
              >
                <Download className="w-3.5 h-3.5" /> Download PNG
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}