'use client';

import { useState, useRef, useEffect } from 'react';
import { Share2, Check, Copy } from 'lucide-react';
import { recordToolEvent } from '@/lib/analytics/tool-analytics';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';

interface ShareButtonProps {
  slug: string;
  name: string;
  description: string;
  variant?: 'icon' | 'pill';
}

export default function ShareButton({
  slug,
  name,
  description,
  variant = 'pill',
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    };
  }, []);

  const showTemporaryError = (msg: string) => {
    setCopyError(msg);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    errorTimerRef.current = setTimeout(() => setCopyError(null), 4000);
  };

  const getShareUrl = () => {
    if (typeof window === 'undefined') return `/tools/${slug}`;
    return `${window.location.origin}/tools/${slug}`;
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCopyError(null);

    const url = getShareUrl();
    const ok = await copyToClipboard(url);
    if (ok) {
      recordToolEvent(slug, 'shares');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
      return;
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${name} | QuickTools Vault`,
          text: `${name} — ${description} (Zero-egress local tool)`,
          url,
        });
        recordToolEvent(slug, 'shares');
        return;
      } catch {
        // User cancelled or native share failed; fall through to visible message
      }
    }

    showTemporaryError('Copy blocked — copy URL from address bar');
  };

  if (variant === 'icon') {
    return (
      <span className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleCopyLink}
          title={copyError || `Copy link to ${name}`}
          aria-label={`Copy link to ${name}`}
          className="p-1 rounded-md text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-surface-subtle/80 transition cursor-pointer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
        </button>
        {copyError && (
          <span
            role="status"
            aria-live="polite"
            className="text-[11px] font-medium text-amber-700 dark:text-amber-300"
          >
            {copyError}
          </span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopyLink}
        title="Copy clean tool URL (no user inputs included)"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/35 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:text-indigo-900 dark:hover:text-white transition cursor-pointer"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Copy className="w-3.5 h-3.5" />
        )}
        {copied ? 'Link Copied' : 'Copy Link'}
      </button>
      {copyError && (
        <span
          role="status"
          aria-live="polite"
          className="text-[11px] font-medium text-amber-700 dark:text-amber-300"
        >
          {copyError}
        </span>
      )}
    </span>
  );
}