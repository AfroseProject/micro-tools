'use client';

import { useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { CopyBtn, useCopyFlag } from '../shared';

// #36 JSON Formatter, Validator & Minifier
export default function JsonFormatterValidator() {
  const [jsonInput, setJsonInput] = useState(
    '{"platform":"QuickTools","tools":100,"clientSide":true,"categories":["Dev","PDF","SEO"]}'
  );
  const [jsonIndent, setJsonIndent] = useState<2 | 4>(2);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const { copied, copyText } = useCopyFlag();

  const formatJson = (minify: boolean) => {
    try {
      const parsed = JSON.parse(jsonInput);
      setJsonInput(minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, jsonIndent));
      setJsonError(null);
    } catch (err) {
      setJsonError(err instanceof Error ? err.message : 'Invalid JSON syntax');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => formatJson(false)}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
        >
          Format / Validate
        </button>
        <button
          onClick={() => formatJson(true)}
          className="px-4 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground transition"
        >
          Minify
        </button>
        <select
          value={jsonIndent}
          onChange={(e) => setJsonIndent(Number(e.target.value) as 2 | 4)}
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs text-foreground"
        >
          <option value={2}>2 Spaces</option>
          <option value={4}>4 Spaces</option>
        </select>
        <CopyBtn copied={copied} onClick={() => copyText(jsonInput)} />
      </div>

      {jsonError ? (
        <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" /> {jsonError}
        </div>
      ) : (
        <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs p-2.5 rounded-xl">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> Ready to validate or transform JSON locally
        </div>
      )}

      <textarea
        rows={12}
        value={jsonInput}
        onChange={(e) => {
          setJsonInput(e.target.value);
          setJsonError(null);
        }}
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400 focus:outline-none"
      />
    </div>
  );
}
