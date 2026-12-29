'use client';

import { useState } from 'react';
import { diffLines } from 'diff';

// #52 Diff Checker (Code & Text Comparison)
export default function DiffChecker() {
  const [diffA, setDiffA] = useState(
    'const version = "1.0.0";\nconst mode = "dev";\nconst port = 3000;'
  );
  const [diffB, setDiffB] = useState(
    'const version = "2.0.0";\nconst mode = "production";\nconst port = 3000;\nconst tls = true;'
  );

  const changes = diffLines(diffA, diffB);

  return (
    <div className="space-y-5">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Original Text / Code</label>
          <textarea
            rows={7}
            value={diffA}
            onChange={(e) => setDiffA(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-2xl p-3.5 text-xs font-mono text-foreground"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">Modified Text / Code</label>
          <textarea
            rows={7}
            value={diffB}
            onChange={(e) => setDiffB(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-2xl p-3.5 text-xs font-mono text-foreground"
          />
        </div>
      </div>

      <div className="bg-surface-subtle border border-border rounded-2xl p-4 font-mono text-xs overflow-x-auto space-y-0.5">
        {changes.map((part, idx) => (
          <pre
            key={idx}
            className={`px-2 py-0.5 rounded whitespace-pre-wrap ${
              part.added
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : part.removed
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                : 'text-muted-foreground'
            }`}
          >
            {part.added ? '+ ' : part.removed ? '- ' : '  '}
            {part.value.replace(/\n$/, '')}
          </pre>
        ))}
      </div>
    </div>
  );
}
