'use client';

import { useState } from 'react';
import { CopyBtn, escapeXml, useCopyFlag } from '../shared';

// #89 Meta Tag & OpenGraph Live Previewer
export default function MetaTagOpenGraphPreviewer() {
  const [metaTitle, setMetaTitle] = useState('QuickTools Vault — Zero-Egress Client-Side Tools');
  const [metaDesc, setMetaDesc] = useState(
    'Convert images, merge PDFs, format JSON, generate QR codes, and run calculators 100% locally in your browser.'
  );
  const [metaUrl, setMetaUrl] = useState('https://quicktools.example.com');
  const [metaImg, setMetaImg] = useState('');
  const { copied, copyText } = useCopyFlag();

  const safeTitle = escapeXml(metaTitle);
  const safeDesc = escapeXml(metaDesc);
  const safeUrl = escapeXml(metaUrl);
  const safeImg = escapeXml(metaImg);

  const metaSnippet = [
    `<title>${safeTitle}</title>`,
    `<meta name="description" content="${safeDesc}" />`,
    `<meta property="og:title" content="${safeTitle}" />`,
    `<meta property="og:description" content="${safeDesc}" />`,
    `<meta property="og:url" content="${safeUrl}" />`,
    metaImg ? `<meta property="og:image" content="${safeImg}" />` : null,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">
            Meta Title ({metaTitle.length}/60)
          </label>
          <input
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Canonical URL</label>
          <input
            value={metaUrl}
            onChange={(e) => setMetaUrl(e.target.value)}
            className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-muted-foreground mb-1">
            Meta Description ({metaDesc.length}/160)
          </label>
          <textarea
            rows={2}
            value={metaDesc}
            onChange={(e) => setMetaDesc(e.target.value)}
            className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-muted-foreground mb-1">OG Image URL (optional)</label>
          <input
            value={metaImg}
            onChange={(e) => setMetaImg(e.target.value)}
            placeholder="https://example.com/og-cover.png"
            className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-3 py-2 text-sm text-foreground focus:outline-none"
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-white text-slate-900 rounded-2xl p-5 space-y-1">
          <div className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold">
            Google SERP Preview
          </div>
          <div className="text-xs text-emerald-700 truncate">{metaUrl}</div>
          <div className="text-lg font-medium text-blue-700 leading-snug line-clamp-1">
            {metaTitle || 'Page Title'}
          </div>
          <div className="text-xs text-muted-foreground line-clamp-2">{metaDesc}</div>
        </div>

        <div className="bg-surface-subtle border border-border rounded-2xl overflow-hidden">
          {metaImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={metaImg} alt="OG preview" className="w-full h-32 object-cover" />
          ) : (
            <div className="h-24 bg-indigo-950/50 flex items-center justify-center text-xs text-indigo-300">
              1200 × 630 Social Card Preview
            </div>
          )}
          <div className="p-4 space-y-1">
            <div className="text-[11px] text-muted-foreground uppercase truncate">
              {metaUrl.replace(/^https?:\/\//, '')}
            </div>
            <div className="text-sm font-bold text-foreground line-clamp-1">{metaTitle}</div>
            <div className="text-xs text-muted-foreground line-clamp-2">{metaDesc}</div>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <pre className="bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-indigo-600 dark:text-indigo-400 overflow-x-auto">
          {metaSnippet}
        </pre>
        <CopyBtn copied={copied} onClick={() => copyText(metaSnippet)} />
      </div>
    </div>
  );
}
