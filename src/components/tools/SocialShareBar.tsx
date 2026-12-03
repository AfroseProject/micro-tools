'use client';

import { useState } from 'react';
import { recordToolEvent } from '@/lib/toolAnalytics';
import { Check, Link2, Mail, Share2 } from 'lucide-react';

interface SocialShareBarProps {
  slug: string;
  name: string;
  description: string;
}

type PlatformId =
  | 'whatsapp'
  | 'facebook'
  | 'x'
  | 'snapchat'
  | 'tiktok'
  | 'instagram'
  | 'linkedin'
  | 'telegram'
  | 'reddit'
  | 'pinterest'
  | 'email'
  | 'copy';

export default function SocialShareBar({
  slug,
  name,
  description,
}: SocialShareBarProps) {
  const [notice, setNotice] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<PlatformId | null>(null);

  const showNotice = (msg: string, key?: PlatformId) => {
    setNotice(msg);
    if (key) setCopiedKey(key);
    setTimeout(() => {
      setNotice(null);
      setCopiedKey(null);
    }, 2800);
  };

  const getCleanToolUrl = () => {
    if (typeof window === 'undefined') return `/tools/${slug}`;
    return `${window.location.origin}/tools/${slug}`;
  };

  const handleShare = async (platform: PlatformId) => {
    const rawUrl = getCleanToolUrl();
    const shareCaption = `${name} — ${description} (Free & 100% browser-local on QuickTools)`;
    const encodedUrl = encodeURIComponent(rawUrl);
    const encodedText = encodeURIComponent(shareCaption);
    const encodedTitle = encodeURIComponent(`${name} | QuickTools`);

    // Platforms without a public web link-share URL (TikTok & Instagram):
    // Use native mobile share sheet first; otherwise copy caption + URL cleanly.
    if (platform === 'tiktok' || platform === 'instagram') {
      const label = platform === 'tiktok' ? 'TikTok' : 'Instagram';
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: `${name} | QuickTools`,
            text: shareCaption,
            url: rawUrl,
          });
          recordToolEvent(slug, 'shares');
          return;
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return;
        }
      }

      try {
        await navigator.clipboard.writeText(`${shareCaption}\n${rawUrl}`);
        recordToolEvent(slug, 'shares');
        showNotice(
          `Copied link & caption for ${label} — paste it into your bio, story link, comment, or DM.`,
          platform
        );
      } catch {
        showNotice(`Copy this URL to share on ${label}: ${rawUrl}`);
      }
      return;
    }

    if (platform === 'copy') {
      try {
        await navigator.clipboard.writeText(rawUrl);
        recordToolEvent(slug, 'shares');
        showNotice('Tool link copied to clipboard.', 'copy');
      } catch {
        showNotice('Unable to access clipboard — copy the link from your address bar.');
      }
      return;
    }

    const urls: Record<Exclude<PlatformId, 'tiktok' | 'instagram' | 'copy'>, string> = {
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      snapchat: `https://www.snapchat.com/share?link=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
      telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      reddit: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
      pinterest: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedText}`,
      email: `mailto:?subject=${encodedTitle}&body=${encodeURIComponent(
        `${shareCaption}\n\nTry it free (0 bytes uploaded):\n${rawUrl}`
      )}`,
    };

    recordToolEvent(slug, 'shares');

    if (platform === 'email') {
      window.location.href = urls.email;
      return;
    }

    window.open(urls[platform], '_blank', 'noopener,noreferrer,width=640,height=640');
  };

  const platforms: Array<{
    id: PlatformId;
    label: string;
    accentClass: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'whatsapp',
      label: 'WhatsApp',
      accentClass: 'hover:border-emerald-500/50 hover:text-emerald-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.86 9.86 0 0 0 4.74 1.2h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2Zm5.76 14.07c-.24.68-1.42 1.3-1.96 1.38-.5.07-1.14.1-1.84-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.29-5.06-4.49-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.6-.37.8-.37h.58c.19 0 .44-.07.69.52.25.6.86 2.09.94 2.24.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.48 1.53.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.77.83 2.07.98.3.15.5.23.58.35.07.13.07.73-.17 1.41Z" />
        </svg>
      ),
    },
    {
      id: 'facebook',
      label: 'Facebook',
      accentClass: 'hover:border-blue-500/50 hover:text-blue-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3.1h-3.1V8.9c0-.9.25-1.5 1.54-1.5h1.66V4.6c-.29-.04-1.27-.12-2.42-.12-2.4 0-4.04 1.46-4.04 4.15v2.27H7.5V14h2.74v8h3.26Z" />
        </svg>
      ),
    },
    {
      id: 'x',
      label: 'X',
      accentClass: 'hover:border-slate-400/60 hover:text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
        </svg>
      ),
    },
    {
      id: 'snapchat',
      label: 'Snapchat',
      accentClass: 'hover:border-yellow-400/50 hover:text-yellow-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12.01 2.5c-2.98 0-5.15 2.04-5.15 5.18 0 .74.08 1.54.15 2.18-.23.1-.51.14-.76.08-.44-.11-.88-.05-1.14.23-.35.37-.24.99.23 1.29.41.26.97.43 1.29.66.15.11.17.34.03.57-.63 1.07-1.69 2.02-3.04 2.45-.45.14-.62.58-.39.96.24.4.89.66 1.72.81.14.03.24.22.31.49.11.42.29.75.73.75.34 0 .79-.12 1.41-.12.56 0 1.06.16 1.69.53.67.39 1.46.84 2.93.84s2.26-.45 2.93-.84c.63-.37 1.13-.53 1.69-.53.62 0 1.07.12 1.41.12.44 0 .62-.33.73-.75.07-.27.17-.46.31-.49.83-.15 1.48-.41 1.72-.81.23-.38.06-.82-.39-.96-1.35-.43-2.41-1.38-3.04-2.45-.14-.23-.12-.46.03-.57.32-.23.88-.4 1.29-.66.47-.3.58-.92.23-1.29-.26-.28-.7-.34-1.14-.23-.25.06-.53.02-.76-.08.07-.64.15-1.44.15-2.18 0-3.14-2.17-5.18-5.15-5.18Z" />
        </svg>
      ),
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      accentClass: 'hover:border-pink-500/50 hover:text-pink-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.3 0 .59.04.88.13V9.4a6.33 6.33 0 0 0-.88-.07A6.34 6.34 0 0 0 3.14 15.67 6.34 6.34 0 0 0 9.48 22a6.34 6.34 0 0 0 6.34-6.34V8.81a8.18 8.18 0 0 0 4.77 1.52V6.89c-.34 0-.68-.07-1-.2Z" />
        </svg>
      ),
    },
    {
      id: 'instagram',
      label: 'Instagram',
      accentClass: 'hover:border-fuchsia-500/50 hover:text-fuchsia-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm-.2 2A3.6 3.6 0 0 0 4 7.6v8.8A3.6 3.6 0 0 0 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6A3.6 3.6 0 0 0 16.4 4H7.6Zm9.65 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z" />
        </svg>
      ),
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      accentClass: 'hover:border-sky-500/50 hover:text-sky-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
        </svg>
      ),
    },
    {
      id: 'telegram',
      label: 'Telegram',
      accentClass: 'hover:border-cyan-400/50 hover:text-cyan-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M21.2 4.3a1 1 0 0 0-1.08-.16L2.88 11.1a.9.9 0 0 0 .06 1.68l4.38 1.46 1.68 5.26a.8.8 0 0 0 1.33.32l2.44-2.36 4.44 3.28a1 1 0 0 0 1.56-.59l2.92-14.6a1 1 0 0 0-.49-1.25ZM9.8 14.92l-.68 2.86-.94-3.18 8.94-6.3-7.32 6.62Z" />
        </svg>
      ),
    },
    {
      id: 'reddit',
      label: 'Reddit',
      accentClass: 'hover:border-orange-500/50 hover:text-orange-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M14.5 3a1.5 1.5 0 0 1 1.48 1.74l-.56 3.32c2.22.25 4.21 1.07 5.56 2.25a2.1 2.1 0 1 1 1.05 3.6c.03.24.05.48.05.73 0 3.74-4.51 6.76-10.08 6.76S1.92 18.38 1.92 14.64c0-.25.02-.49.05-.73a2.1 2.1 0 1 1 1.05-3.6c1.35-1.18 3.34-2 5.56-2.25l.74-4.38a.75.75 0 0 1 .9-.6l3.38.71A1.5 1.5 0 0 1 14.5 3Zm-5.75 9.25a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm6.5 0a1.35 1.35 0 1 0 0 2.7 1.35 1.35 0 0 0 0-2.7Zm-6.1 4.45a.7.7 0 0 0-.1 1c.76.89 1.93 1.3 2.95 1.3s2.19-.41 2.95-1.3a.7.7 0 1 0-1.06-.92c-.47.54-1.2.82-1.89.82s-1.42-.28-1.89-.82a.7.7 0 0 0-.96-.08Z" />
        </svg>
      ),
    },
    {
      id: 'pinterest',
      label: 'Pinterest',
      accentClass: 'hover:border-rose-500/50 hover:text-rose-300',
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
          <path d="M12.02 2C6.5 2 2 6.48 2 12c0 4.24 2.64 7.86 6.36 9.32-.09-.79-.17-2.01.04-2.88.18-.78 1.18-5.01 1.18-5.01s-.3-.6-.3-1.49c0-1.4.81-2.44 1.82-2.44.86 0 1.27.64 1.27 1.42 0 .86-.55 2.15-.84 3.35-.24 1 .5 1.82 1.49 1.82 1.79 0 3.17-1.89 3.17-4.61 0-2.41-1.73-4.1-4.21-4.1-2.87 0-4.55 2.15-4.55 4.38 0 .87.33 1.8.75 2.3a.3.3 0 0 1 .07.29c-.08.31-.25 1-.28 1.14-.04.18-.15.22-.34.13-1.26-.59-2.05-2.43-2.05-3.91 0-3.18 2.31-6.11 6.67-6.11 3.5 0 6.22 2.5 6.22 5.83 0 3.48-2.19 6.28-5.24 6.28-1.02 0-1.99-.53-2.32-1.16l-.63 2.4c-.23.88-.85 1.98-1.26 2.65.95.29 1.95.45 2.99.45 5.52 0 10-4.48 10-10S17.54 2 12.02 2Z" />
        </svg>
      ),
    },
    {
      id: 'email',
      label: 'Email',
      accentClass: 'hover:border-indigo-400/50 hover:text-indigo-300',
      icon: <Mail className="w-4 h-4" />,
    },
    {
      id: 'copy',
      label: copiedKey === 'copy' ? 'Copied' : 'Copy Link',
      accentClass: 'hover:border-emerald-400/50 hover:text-emerald-300',
      icon:
        copiedKey === 'copy' ? (
          <Check className="w-4 h-4 text-emerald-400" />
        ) : (
          <Link2 className="w-4 h-4" />
        ),
    },
  ];

  return (
    <section className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-indigo-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Share This Tool
          </h2>
        </div>
        <span className="text-[11px] text-slate-500">
          Shares the clean tool link only — your private inputs never leave your device
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {platforms.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handleShare(p.id)}
            title={`Share ${name} on ${p.label}`}
            className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950/90 border border-slate-800 text-xs font-semibold text-slate-300 transition ${p.accentClass}`}
          >
            {copiedKey === p.id && p.id !== 'copy' ? (
              <Check className="w-4 h-4 text-emerald-400" />
            ) : (
              p.icon
            )}
            <span>{p.label}</span>
          </button>
        ))}
      </div>

      {notice && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs px-3.5 py-2.5 rounded-xl">
          {notice}
        </div>
      )}
    </section>
  );
}