'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { CopyBtn, downloadFile, useCopyFlag } from '../shared';

// #96 Robots.txt File Generator
export default function RobotsTxtGenerator() {
  const [userAgent, setUserAgent] = useState('*');
  const [disallowPaths, setDisallowPaths] = useState('/admin/\n/private/\n/api/');
  const [allowPaths, setAllowPaths] = useState('/');
  const [sitemapUrl, setSitemapUrl] = useState('https://example.com/sitemap.xml');
  const { copied, copyText } = useCopyFlag();

  const robots = [
    `User-agent: ${userAgent.trim() || '*'}`,
    ...allowPaths
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `Allow: ${p}`),
    ...disallowPaths
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean)
      .map((p) => `Disallow: ${p}`),
    sitemapUrl.trim() ? `\nSitemap: ${sitemapUrl.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1">User-Agent</label>
          <input
            value={userAgent}
            onChange={(e) => setUserAgent(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-sm text-foreground font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Sitemap URL</label>
          <input
            value={sitemapUrl}
            onChange={(e) => setSitemapUrl(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-sm text-foreground font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">Allow Paths (one per line)</label>
          <textarea
            rows={3}
            value={allowPaths}
            onChange={(e) => setAllowPaths(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl p-3 text-xs font-mono text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1">
            Disallow Paths (one per line)
          </label>
          <textarea
            rows={3}
            value={disallowPaths}
            onChange={(e) => setDisallowPaths(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl p-3 text-xs font-mono text-foreground"
          />
        </div>
      </div>
      <pre className="bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-400 overflow-x-auto">
        {robots}
      </pre>
      <div className="flex flex-wrap gap-2">
        <CopyBtn copied={copied} onClick={() => copyText(robots)} />
        <button
          onClick={() => downloadFile(robots, 'robots.txt', 'text/plain')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
        >
          <Download className="w-3.5 h-3.5" /> Download robots.txt
        </button>
      </div>
    </div>
  );
}
