'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  getFavorites,
  toggleFavorite,
  recordRecent,
  readMagicPayload,
  clearMagicPayload,
  PREFS_UPDATED_EVENT,
} from '@/lib/preferences/tool-preferences';
import { recordToolEvent } from '@/lib/analytics/tool-analytics';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { buildSharedStateUrl } from '@/lib/sharing/url-state';
import ShareButton from '@/components/sharing/ShareButton';
import ShareCardModal from '@/components/sharing/ShareCardModal';
import OfflineQrModal from '@/components/sharing/OfflineQrModal';
import { Button } from '@/components/ui/Button';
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
  Building2,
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
  const [stateLinkNotice, setStateLinkNotice] = useState<{
    kind: 'info' | 'warning';
    text: string;
  } | null>(null);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const viewRecordedForSlugRef = useRef<string | null>(null);
  const noticeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotice = (kind: 'info' | 'warning', text: string) => {
    setStateLinkNotice({ kind, text });
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => setStateLinkNotice(null), 4000);
  };

  useEffect(() => {
    recordRecent(slug);
    if (viewRecordedForSlugRef.current !== slug) {
      viewRecordedForSlugRef.current = slug;
      recordToolEvent(slug, 'views');
    }
    setIsPinned(getFavorites().includes(slug));
    setMagicPayload(readMagicPayload(slug));
    setStateLinkNotice(null);

    const sync = () => setIsPinned(getFavorites().includes(slug));
    window.addEventListener(PREFS_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, sync);
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [slug]);

  const handleTogglePin = () => {
    const next = toggleFavorite(slug);
    setIsPinned(next.includes(slug));
  };

  const handleCopyPayload = async () => {
    if (!magicPayload) return;
    const ok = await copyToClipboard(magicPayload);
    if (ok) {
      setPayloadCopied(true);
      setTimeout(() => setPayloadCopied(false), 1500);
    } else {
      showNotice('warning', 'Clipboard unavailable — select and copy the pasted payload manually.');
    }
  };

  const handleShareLiveState = async () => {
    setStateLinkNotice(null);
    const result = buildSharedStateUrl(slug);
    if (!result.url) {
      const noShareableFields =
        result.fieldCount === 0 &&
        typeof result.error === 'string' &&
        result.error.toLowerCase().includes('no shareable');

      if (noShareableFields) {
        const cleanUrl = `${window.location.origin}/tools/${slug}`;
        const copiedClean = await copyToClipboard(cleanUrl);
        if (copiedClean) {
          recordToolEvent(slug, 'shares');
          setStateLinkCopied(true);
          setTimeout(() => setStateLinkCopied(false), 2000);
          showNotice('info', 'Copied tool link (uploaded files & passwords stay private)');
        } else {
          showNotice(
            'warning',
            'Clipboard unavailable — copy this tool URL from your browser address bar.'
          );
        }
        return;
      }

      showNotice('warning', result.error || 'Could not encode tool state.');
      return;
    }

    try {
      window.history.replaceState(null, '', result.url);
    } catch {
      // Ignore history restrictions in sandboxed environments
    }

    const copied = await copyToClipboard(result.url);
    if (copied) {
      recordToolEvent(slug, 'shares');
      setStateLinkCopied(true);
      setTimeout(() => setStateLinkCopied(false), 2000);
    } else {
      showNotice('warning', 'Updated address bar with live state link — copy it from your browser.');
    }
  };

  return (
    <>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePin}
            className={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-medium transition cursor-pointer ${
              isPinned
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300'
                : 'bg-surface-subtle border-border text-foreground hover:border-border-strong hover:text-foreground'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400 text-amber-500 dark:text-amber-400' : ''}`} />
            {isPinned ? 'Pinned' : 'Pin'}
          </button>

          <button
            type="button"
            onClick={handleShareLiveState}
            title="Encode current inputs into a private #qt= URL hash (0 bytes sent to server)"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/30 text-xs font-medium text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 dark:hover:text-emerald-300 transition cursor-pointer"
          >
            {stateLinkCopied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <Link2 className="w-3.5 h-3.5" />
            )}
            {stateLinkCopied ? 'Copied!' : 'Share State'}
          </button>

          <button
            type="button"
            onClick={() => setQrModalOpen(true)}
            title="Generate an offline-scannable QR code for this tool's live #qt= state"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-surface-subtle hover:bg-surface-hover border border-border hover:border-border-strong text-xs font-medium text-foreground hover:text-foreground transition cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            QR
          </button>

          <button
            type="button"
            onClick={() => setCardModalOpen(true)}
            title="Generate a 1200×630 PNG result card for X, LinkedIn, or WhatsApp"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-surface-subtle hover:bg-surface-hover border border-border hover:border-border-strong text-xs font-medium text-foreground hover:text-foreground transition cursor-pointer"
          >
            <ImageIcon className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            Card PNG
          </button>

          <ShareButton slug={slug} name={name} description={description} variant="pill" />

          <Link
            href="/intranet"
            title="Download a 1-page IT Security Brief to self-host QuickTools Vault on your company intranet"
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-surface-subtle hover:bg-surface-hover border border-border hover:border-emerald-500/40 text-xs font-medium text-foreground hover:text-emerald-600 dark:hover:text-emerald-400 transition"
          >
            <Building2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            Ask IT to Self-Host
          </Link>
        </div>

        {stateLinkNotice && (
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 text-xs px-3.5 py-2 rounded-xl border ${
              stateLinkNotice.kind === 'info'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300'
            }`}
          >
            {stateLinkNotice.kind === 'info' ? (
              <Check className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{stateLinkNotice.text}</span>
          </div>
        )}

        {magicPayload && (
          <div className="bg-indigo-500/10 border border-indigo-500/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Wand2 className="w-3.5 h-3.5" /> Magic Paste Ready (Paste with Ctrl+V into the tool)
              </div>
              <p className="text-xs font-mono text-muted-foreground truncate">{magicPayload}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                variant="primary"
                size="sm"
                onClick={handleCopyPayload}
              >
                {payloadCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {payloadCopied ? 'Copied' : 'Copy Paste'}
              </Button>
              <button
                type="button"
                onClick={() => {
                  clearMagicPayload();
                  setMagicPayload(null);
                }}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground"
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