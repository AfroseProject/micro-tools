'use client';

import { useState } from 'react';
import { marked } from 'marked';
import { CopyBtn, sanitizePreviewHtml, useCopyFlag } from '../shared';

export default function MarkdownLiveEditor() {
  const { copied, copyText } = useCopyFlag();
  const [mdInput, setMdInput] = useState(
    '# QuickTools Markdown Editor\n\nWrite **bold**, *italic*, and `inline code` with instant preview.\n\n- Zero server latency\n- Clean HTML export\n\n```js\nconsole.log("100% client-side");\n```'
  );

  const rawHtml = marked.parse(mdInput, { async: false }) as string;
  const safeHtml = sanitizePreviewHtml(rawHtml);

  return (
    <div className="space-y-4">
      <div className="flex justify-end gap-2">
        <CopyBtn copied={copied} onClick={() => copyText(safeHtml)} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={13}
          value={mdInput}
          onChange={(e) => setMdInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <div
          className="bg-surface-subtle border border-border rounded-2xl p-5 text-sm text-foreground space-y-3 overflow-auto max-h-[340px] [&_h1]:text-xl [&_h1]:font-bold [&_h2]:text-lg [&_h2]:font-bold [&_code]:bg-surface-subtle [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_pre]:bg-surface-hover [&_pre]:p-3 [&_pre]:rounded-xl [&_ul]:list-disc [&_ul]:pl-5"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      </div>
    </div>
  );
}
