'use client';

import { useState } from 'react';

// #38 Regex Tester & Syntax Highlighter
export default function RegexTester() {
  const [regexPattern, setRegexPattern] = useState(
    '\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b'
  );
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexSample, setRegexSample] = useState(
    'Contact support@quicktools.dev or sales@example.org for enterprise inquiries.'
  );

  let matches: string[] = [];
  let regexErr: string | null = null;
  try {
    const safeFlags = regexFlags.includes('g') ? regexFlags : `${regexFlags}g`;
    const re = new RegExp(regexPattern, safeFlags);
    matches = Array.from(regexSample.matchAll(re), (m) => m[0]);
  } catch (err) {
    regexErr = err instanceof Error ? err.message : 'Invalid regular expression';
  }

  const toggleFlag = (f: string) => {
    setRegexFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : prev + f));
  };

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-4 gap-3">
        <input
          value={regexPattern}
          onChange={(e) => setRegexPattern(e.target.value)}
          placeholder="Regular expression pattern..."
          className="sm:col-span-3 bg-surface-subtle border border-border focus:border-ring rounded-xl px-4 py-2.5 text-sm font-mono text-indigo-600 dark:text-indigo-400 focus:outline-none"
        />
        <div className="flex items-center gap-1.5">
          {['g', 'i', 'm', 's'].map((flag) => (
            <button
              key={flag}
              onClick={() => toggleFlag(flag)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-mono font-bold border transition ${
                regexFlags.includes(flag)
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-surface-subtle border-border text-muted-foreground'
              }`}
            >
              {flag}
            </button>
          ))}
        </div>
      </div>

      <textarea
        rows={5}
        value={regexSample}
        onChange={(e) => setRegexSample(e.target.value)}
        placeholder="Paste test string..."
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-sm font-mono text-foreground"
      />

      {regexErr ? (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {regexErr}
        </div>
      ) : (
        <div className="bg-surface-subtle border border-border rounded-2xl p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">
            Matches Found: <span className="text-emerald-400">{matches.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {matches.length > 0 ? (
              matches.map((m, idx) => (
                <span
                  key={`${m}-${idx}`}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono"
                >
                  {m}
                </span>
              ))
            ) : (
              <span className="text-xs text-muted-foreground">No matches yet.</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
