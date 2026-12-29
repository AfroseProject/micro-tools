'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

// #91 Duplicate Line Remover & Text Sorter
export default function DuplicateLineRemover() {
  const [text, setText] = useState('');
  const { copied, copyText } = useCopyFlag();

  const lines = text.split('\n');
  const apply = (fn: (arr: string[]) => string[]) => setText(fn(lines).join('\n'));

  return (
    <div className="space-y-4">
      <textarea
        rows={8}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste one item per line..."
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-sm font-mono text-foreground focus:outline-none"
      />
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => apply((arr) => Array.from(new Set(arr)))}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
        >
          Remove Duplicates
        </button>
        <button
          onClick={() => apply((arr) => arr.map((l) => l.trim()).filter(Boolean))}
          className="px-3.5 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border text-xs font-semibold text-foreground transition"
        >
          Trim &amp; Drop Empty
        </button>
        <button
          onClick={() => apply((arr) => [...arr].sort((a, b) => a.localeCompare(b)))}
          className="px-3.5 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border text-xs font-semibold text-foreground transition"
        >
          Sort A → Z
        </button>
        <button
          onClick={() => apply((arr) => [...arr].sort((a, b) => b.localeCompare(a)))}
          className="px-3.5 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border text-xs font-semibold text-foreground transition"
        >
          Sort Z → A
        </button>
        <button
          onClick={() =>
            apply((arr) =>
              [...arr].sort((a, b) => {
                const na = parseFloat(a);
                const nb = parseFloat(b);
                if (!isNaN(na) && !isNaN(nb)) return na - nb;
                return a.localeCompare(b);
              })
            )
          }
          className="px-3.5 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border text-xs font-semibold text-foreground transition"
        >
          Sort Numeric
        </button>
        <button
          onClick={() => apply((arr) => [...arr].reverse())}
          className="px-3.5 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border text-xs font-semibold text-foreground transition"
        >
          Reverse
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(text)} />
      </div>
    </div>
  );
}
