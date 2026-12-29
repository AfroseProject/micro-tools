'use client';

import { useState } from 'react';
import { marked } from 'marked';
import { Download, Printer } from 'lucide-react';
import { downloadBlob } from '@/lib/pdf/pdf-helpers';
import { sanitizePreviewHtml } from '@/lib/security/sanitize-html';

// #30 Markdown to PDF / HTML Exporter
export default function MarkdownToPdfExporter() {
  const [mdText, setMdText] = useState(
    '# Project Proposal\n\nPrepared locally using **QuickTools Vault**.\n\n## Key Deliverables\n\n- 100% client-side execution\n- Zero server storage\n- Instant print & PDF export\n'
  );

  const renderedHtml = sanitizePreviewHtml(marked.parse(mdText, { async: false }) as string);

  const buildStandaloneHtml = () => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<title>Exported Document</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 780px; margin: 40px auto; padding: 0 24px; color: #0f172a; line-height: 1.65; }
  h1, h2, h3 { color: #0f172a; margin-top: 1.4em; }
  code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 0.9em; }
  pre { background: #0f172a; color: #f8fafc; padding: 14px; border-radius: 8px; overflow-x: auto; }
  blockquote { border-left: 4px solid #6366f1; margin: 0; padding-left: 14px; color: #475569; }
</style>
</head>
<body>${renderedHtml}</body>
</html>`;

  const printToPdf = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentDocument;
    if (doc) {
      doc.open();
      doc.write(buildStandaloneHtml());
      doc.close();
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    }
    setTimeout(() => document.body.removeChild(iframe), 1500);
  };

  const downloadHtml = () => {
    const blob = new Blob([buildStandaloneHtml()], { type: 'text/html;charset=utf-8' });
    downloadBlob(blob, 'document.html');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={printToPdf}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
        >
          <Printer className="w-4 h-4" /> Print / Save as PDF
        </button>
        <button
          onClick={downloadHtml}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground"
        >
          <Download className="w-4 h-4" /> Download Styled HTML
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={12}
          value={mdText}
          onChange={(e) => setMdText(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <div
          className="bg-white text-slate-900 rounded-2xl p-6 text-sm space-y-3 overflow-auto max-h-[340px] [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{ __html: renderedHtml }}
        />
      </div>
    </div>
  );
}
