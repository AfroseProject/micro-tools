'use client';

import { useState, useRef, useEffect } from 'react';
import { Share2, Check, Copy, Link2, ExternalLink } from 'lucide-react';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [menuOpen]);

  const getShareUrl = () => {
    if (typeof window === 'undefined') return `/tools/${slug}`;
    return `${window.location.origin}/tools/${slug}`;
  };

  const handlePrimaryClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const url = getShareUrl();
    const shareText = `${name} — ${description} (100% client-side, 0 bytes uploaded)`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `${name} | QuickTools`, text: shareText, url });
        recordToolEvent(slug, 'shares');
        return;
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') return;
      }
    }

    setMenuOpen((prev) => !prev);
  };

  const handleCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await navigator.clipboard.writeText(getShareUrl());
    recordToolEvent(slug, 'shares');
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setMenuOpen(false);
    }, 1200);
  };

  const openSocial = (e: React.MouseEvent, target: 'x' | 'whatsapp' | 'linkedin') => {
    e.preventDefault();
    e.stopPropagation();
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(`${name} — ${description} (Free, 100% browser-local)`);
    const dest =
      target === 'x'
        ? `https://twitter.com/intent/tweet?text=${text}&url=${url}`
        : target === 'whatsapp'
        ? `https://wa.me/?text=${text}%20${url}`
        : `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;

    recordToolEvent(slug, 'shares');
    window.open(dest, '_blank', 'noopener,noreferrer');
    setMenuOpen(false);
  };

  return (
    <div
      ref={wrapperRef}
      className="relative inline-flex"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {variant === 'icon' ? (
        <button
          type="button"
          onClick={handlePrimaryClick}
          title={`Share ${name}`}
          aria-label={`Share ${name}`}
          className="p-1 rounded-md text-slate-500 hover:text-indigo-400 hover:bg-slate-800/80 transition"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handlePrimaryClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/15 hover:bg-indigo-600/25 border border-indigo-500/35 text-xs font-semibold text-indigo-300 hover:text-white transition"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5 text-emerald-400" />
          ) : (
            <Share2 className="w-3.5 h-3.5" />
          )}
          {copied ? 'Link Copied' : 'Share'}
        </button>
      )}

      {menuOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl p-1.5 z-50 space-y-0.5 text-xs">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 transition"
          >
            <span className="inline-flex items-center gap-2">
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-indigo-400" />
              )}
              {copied ? 'Copied!' : 'Copy Tool Link'}
            </span>
            <Link2 className="w-3 h-3 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={(e) => openSocial(e, 'whatsapp')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 transition"
          >
            <span>Share on WhatsApp</span>
            <ExternalLink className="w-3 h-3 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={(e) => openSocial(e, 'x')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 transition"
          >
            <span>Share on X</span>
            <ExternalLink className="w-3 h-3 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={(e) => openSocial(e, 'linkedin')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-slate-200 hover:bg-slate-800 transition"
          >
            <span>Share on LinkedIn</span>
            <ExternalLink className="w-3 h-3 text-slate-500" />
          </button>
        </div>
      )}
    </div>
  );
}