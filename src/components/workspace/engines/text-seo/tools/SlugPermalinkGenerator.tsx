'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

// #90 Slug / Permalink Generator
export default function SlugPermalinkGenerator() {
  const [text, setText] = useState('');
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const { copied, copyText } = useCopyFlag();

  const cleanSlug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]+/g, ' ')
    .trim()
    .replace(/\s+/g, separator);

  return (
    <div className="space-y-4">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter blog headline (e.g., 10 Best Client-Side SEO Tools in 2026!)"
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-4 py-3 text-sm text-foreground focus:outline-none"
      />
      <div className="flex gap-2">
        <button
          onClick={() => setSeparator('-')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            separator === '-'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Hyphen (-)
        </button>
        <button
          onClick={() => setSeparator('_')}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
            separator === '_'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Underscore (_)
        </button>
      </div>
      <div className="flex items-center justify-between gap-4 bg-surface-subtle border border-border rounded-2xl p-4">
        <code className="text-sm font-mono text-emerald-400 break-all">
          {cleanSlug || 'your-clean-url-slug'}
        </code>
        <CopyBtn copied={copied} onClick={() => copyText(cleanSlug)} />
      </div>
    </div>
  );
}
