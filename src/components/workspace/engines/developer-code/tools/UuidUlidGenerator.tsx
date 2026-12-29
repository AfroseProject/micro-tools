'use client';

import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyBtn, generateUlid, useCopyFlag } from '../shared';

// #44 UUID / ULID Generator
export default function UuidUlidGenerator() {
  const [idType, setIdType] = useState<'uuid' | 'ulid'>('uuid');
  const [idCount, setIdCount] = useState(10);
  const [generatedIds, setGeneratedIds] = useState<string[]>(() =>
    Array.from({ length: 10 }, () => crypto.randomUUID())
  );
  const { copied, copyText } = useCopyFlag();

  const regen = (type = idType, count = idCount) => {
    const safeCount = Math.min(500, Math.max(1, count));
    setGeneratedIds(
      Array.from({ length: safeCount }, () =>
        type === 'uuid' ? crypto.randomUUID() : generateUlid()
      )
    );
  };

  const joined = generatedIds.join('\n');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={idType}
          onChange={(e) => {
            const next = e.target.value as 'uuid' | 'ulid';
            setIdType(next);
            regen(next, idCount);
          }}
          className="bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-xs text-foreground"
        >
          <option value="uuid">UUID v4 (Random)</option>
          <option value="ulid">ULID (Timestamp Sortable)</option>
        </select>
        <input
          type="number"
          min={1}
          max={500}
          value={idCount}
          onChange={(e) => setIdCount(Number(e.target.value) || 1)}
          className="w-24 bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs font-mono text-foreground"
        />
        <button
          onClick={() => regen()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Generate
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(joined)} />
      </div>
      <textarea
        readOnly
        rows={10}
        value={joined}
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-400"
      />
    </div>
  );
}
