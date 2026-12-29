'use client';

import { useState } from 'react';
import { CopyBtn, parseCurlCommand, useCopyFlag } from '../shared';

// #43 cURL to Fetch / Axios / Python Converter
export default function CurlConverter() {
  const [curlInput, setCurlInput] = useState(
    `curl -X POST https://api.example.com/v1/users -H "Authorization: Bearer token123" -H "Content-Type: application/json" -d '{"name":"Ada","role":"engineer"}'`
  );
  const [curlTarget, setCurlTarget] = useState<'fetch' | 'axios' | 'python'>('fetch');
  const { copied, copyText } = useCopyFlag();

  const converted = parseCurlCommand(curlInput, curlTarget);

  return (
    <div className="space-y-4">
      <textarea
        rows={4}
        value={curlInput}
        onChange={(e) => setCurlInput(e.target.value)}
        placeholder="Paste a cURL command..."
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          {(['fetch', 'axios', 'python'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setCurlTarget(t)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize ${
                curlTarget === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-surface-subtle text-muted-foreground border border-border'
              }`}
            >
              {t === 'python' ? 'Python (requests)' : t}
            </button>
          ))}
        </div>
        <CopyBtn copied={copied} onClick={() => copyText(converted)} />
      </div>
      <pre className="bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400 overflow-x-auto">
        {converted}
      </pre>
    </div>
  );
}
