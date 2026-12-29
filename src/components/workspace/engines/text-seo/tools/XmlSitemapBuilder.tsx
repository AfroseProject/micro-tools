'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { CopyBtn, downloadFile, escapeXml, useCopyFlag } from '../shared';

// #97 XML Sitemap Builder from Links List
export default function XmlSitemapBuilder() {
  const [text, setText] = useState('');
  const [changeFreq, setChangeFreq] = useState('weekly');
  const [priority, setPriority] = useState('0.8');
  const { copied, copyText } = useCopyFlag();

  const urls = text
    .split('\n')
    .map((u) => u.trim())
    .filter((u) => /^https?:\/\//i.test(u));
  const today = new Date().toISOString().split('T')[0];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changeFreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>`;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <select
          value={changeFreq}
          onChange={(e) => setChangeFreq(e.target.value)}
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs text-foreground"
        >
          <option value="daily">Change Frequency: Daily</option>
          <option value="weekly">Change Frequency: Weekly</option>
          <option value="monthly">Change Frequency: Monthly</option>
        </select>
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs text-foreground"
        >
          <option value="1.0">Priority: 1.0</option>
          <option value="0.8">Priority: 0.8</option>
          <option value="0.5">Priority: 0.5</option>
        </select>
      </div>
      <textarea
        rows={5}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={'https://example.com/\nhttps://example.com/about\nhttps://example.com/contact'}
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-xs font-mono text-foreground focus:outline-none"
      />
      <pre className="bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-indigo-600 dark:text-indigo-400 max-h-60 overflow-auto">
        {xml}
      </pre>
      <div className="flex flex-wrap gap-2">
        <CopyBtn copied={copied} onClick={() => copyText(xml)} />
        <button
          onClick={() => downloadFile(xml, 'sitemap.xml', 'application/xml')}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
        >
          <Download className="w-3.5 h-3.5" /> Download sitemap.xml
        </button>
      </div>
    </div>
  );
}
