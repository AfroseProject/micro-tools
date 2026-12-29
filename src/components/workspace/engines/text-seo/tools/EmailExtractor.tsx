'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

// #94 Email Address Extractor from Text
export default function EmailExtractor() {
  const [text, setText] = useState('');
  const { copied, copyText } = useCopyFlag();

  const matches = Array.from(
    new Set(
      (text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []).map((e) =>
        e.toLowerCase()
      )
    )
  );
  const output = matches.join('\n');

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground">Raw Input Text</label>
        <textarea
          rows={9}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste unstructured text containing email addresses..."
          className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-xs font-mono text-foreground focus:outline-none"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground">Unique Emails ({matches.length})</label>
          <CopyBtn copied={copied} onClick={() => copyText(output)} />
        </div>
        <textarea
          readOnly
          rows={9}
          value={output}
          placeholder="Extracted emails appear here..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-400"
        />
      </div>
    </div>
  );
}
