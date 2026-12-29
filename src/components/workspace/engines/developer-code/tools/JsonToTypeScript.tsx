'use client';

import { useState } from 'react';
import { CopyBtn, jsonToTsInterfaces, useCopyFlag } from '../shared';

// #46 JSON to TypeScript Interface Generator
export default function JsonToTypeScript() {
  const [tsRootName, setTsRootName] = useState('ApiResponse');
  const [tsJsonInput, setTsJsonInput] = useState(
    '{\n  "id": 42,\n  "title": "QuickTools",\n  "active": true,\n  "tags": ["nextjs", "tailwind"],\n  "author": { "name": "Dev", "verified": true }\n}'
  );
  const { copied, copyText } = useCopyFlag();

  let tsOut = '';
  let tsErr: string | null = null;
  try {
    tsOut = jsonToTsInterfaces(JSON.parse(tsJsonInput), tsRootName.trim() || 'Root');
  } catch (err) {
    tsErr = err instanceof Error ? err.message : 'Invalid JSON payload';
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <input
          value={tsRootName}
          onChange={(e) => setTsRootName(e.target.value)}
          placeholder="Root Interface Name"
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2 text-xs font-mono text-foreground"
        />
        <CopyBtn copied={copied} onClick={() => copyText(tsOut)} />
      </div>
      {tsErr && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {tsErr}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={11}
          value={tsJsonInput}
          onChange={(e) => setTsJsonInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <textarea
          readOnly
          rows={11}
          value={tsOut}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400"
        />
      </div>
    </div>
  );
}
