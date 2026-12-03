'use client';

import { useState, useEffect, useRef } from 'react';
import {
  getFavorites,
  toggleFavorite,
  recordRecent,
  readMagicPayload,
  clearMagicPayload,
  PREFS_UPDATED_EVENT,
} from '@/lib/toolPreferences';
import { recordToolEvent } from '@/lib/toolAnalytics';
import { buildSharedStateUrl } from '@/lib/urlState';
import ShareButton from '@/components/ShareButton';
import ShareCardModal from '@/components/tools/ShareCardModal';
import OfflineQrModal from '@/components/tools/OfflineQrModal';
import {
  Star,
  Check,
  Copy,
  X,
  Wand2,
  Link2,
  Image as ImageIcon,
  AlertCircle,
  QrCode,
} from 'lucide-react';

interface ToolActionBarProps {
  slug: string;
  name: string;
  category: string;
  description: string;
  tech: string;
}

export default function ToolActionBar({
  slug,
  name,
  category,
  description,
  tech,
}: ToolActionBarProps) {
  const [isPinned, setIsPinned] = useState(false);
  const [magicPayload, setMagicPayload] = useState<string | null>(null);
  const [payloadCopied, setPayloadCopied] = useState(false);
  const [stateLinkCopied, setStateLinkCopied] = useState(false);
  const [stateLinkError, setStateLinkError] = useState<string | null>(null);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const viewRecordedForSlugRef = useRef<string | null>(null);

  useEffect(() => {
    recordRecent(slug);
    if (viewRecordedForSlugRef.current !== slug) {
      viewRecordedForSlugRef.current = slug;
      recordToolEvent(slug, 'views');
    }
    setIsPinned(getFavorites().includes(slug));
    setMagicPayload(readMagicPayload(slug));
    setStateLinkError(null);

    const sync = () => setIsPinned(getFavorites().includes(slug));
    window.addEventListener(PREFS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PREFS_UPDATED_EVENT, sync);
  }, [slug]);

  const handleTogglePin = () => {
    const next = toggleFavorite(slug);
    setIsPinned(next.includes(slug));
  };

  const handleCopyPayload = async () => {
    if (!magicPayload) return;
    await navigator.clipboard.writeText(magicPayload);
    setPayloadCopied(true);
    setTimeout(() => setPayloadCopied(false), 1500);
  };

  const handleShareLiveState = async () => {
    setStateLinkError(null);
    const result = buildSharedStateUrl(slug);
    if (!result.url) {
      setStateLinkError(result.error || 'Could not encode tool state.');
      setTimeout(() => setStateLinkError(null), 4000);
      return;
    }

    try {
      window.history.replaceState(null, '', result.url);
      await navigator.clipboard.writeText(result.url);
      recordToolEvent(slug, 'shares');
      setStateLinkCopied(true);
      setTimeout(() => setStateLinkCopied(false), 2000);
    } catch {
      setStateLinkError('Updated address bar with live state link — copy it from your browser.');
    }
  };

  return (
    <>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePin}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
              isPinned
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400 text-amber-400' : ''}`} />
            {isPinned ? 'Pinned' : 'Pin'}
          </button>

          <button
            type="button"
            onClick={handleShareLiveState}
            title="Encode current inputs into a private #qt= URL hash (0 bytes sent to server)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-xs font-semibold text-emerald-300 hover:text-emerald-200 transition"
          >
            {stateLinkCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Link2 className="w-3.5 h-3.5" />
            )}
            {stateLinkCopied ? 'Live State Copied!' : 'Share State'}
          </button>

          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            title="Generate an offline-scannable QR code for this tool's live #qt= state"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            <QrCode className="w-3.5 h-3.5 text-cyan-400" />
            QR State
          </button>

          <button
            type="button"
            onClick={() => setCardModalOpen(true)}
            title="Generate a 1200×630 PNG result card for X, LinkedIn, or WhatsApp"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500/40 text-xs font-semibold text-slate-300 hover:text-white transition"
          >
            <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
            Card PNG
          </button>

          <ShareButton slug={slug} name={name} description={description} variant="pill" />
        </div>

        {stateLinkError && (
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs px-3.5 py-2 rounded-xl">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{stateLinkError}</span>
          </div>
        )}

        {magicPayload && (
          <div className="bg-indigo-950/40 border border-indigo-500/40 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-300">
                <Wand2 className="w-3.5 h-3.5" /> Magic Paste Ready (Paste with Ctrl+V into the tool)
              </div>
              <p className="text-xs font-mono text-slate-300 truncate">{magicPayload}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyPayload}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
              >
                {payloadCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {payloadCopied ? 'Copied' : 'Copy Paste'}
              </button>
              <button
                type="button"
                onClick={() => {
                  clearMagicPayload();
                  setMagicPayload(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white"
                aria-label="Dismiss magic paste"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      <ShareCardModal
        open={cardModalOpen}
        onClose={() => setCardModalOpen(false)}
        slug={slug}
        name={name}
        category={category}
        description={description}
        tech={tech}
      />

      <OfflineQrModal
        open={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        slug={slug}
        name={name}
      />
    </>
  );
}