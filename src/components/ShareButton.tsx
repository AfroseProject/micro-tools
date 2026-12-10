'use client';

import { useState } from 'react';
import { Share2, Check, Copy } from 'lucide-react';
import { recordToolEvent } from '@/lib/toolAnalytics';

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

  const getShareUrl = () => {
    if (typeof window === 'undefined') return `/tools/${slug}`;
    return `${window.location.origin}/tools/${slug}`;
  };

  const handleCopyLink = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const url = getShareUrl();
    try {
      await navigator.clipboard.writeText(url);
      recordToolEvent(slug, 'shares');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: `${name} | QuickTools Vault`,
            text: `${name} — ${description} (Zero-egress local tool)`,
            url,
          });
          recordToolEvent(slug, 'shares');
        } catch {
          // User cancelled native share
        }
      }
    }
  };

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={handleCopyLink}
        title={`Copy link to ${name}`}
        aria-label={`Copy link to ${name}`}
        className="p-1 rounded-md text-slate-500 hover:text-indigo-400 hover:bg-slate-800/80 transition"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 text-emerald-400" />
        ) : (
          <Share2 className="w-3.5 h-3.5" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopyLink}
      title="Copy clean tool URL (no user inputs included)"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/35 text-xs font-semibold text-indigo-300 hover:text-white transition"
    >
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
      {copied ? 'Link Copied' : 'Copy Link'}
    </button>
  );
}