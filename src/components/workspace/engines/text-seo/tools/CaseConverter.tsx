'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

// #87 Case Converter
export default function CaseConverter() {
  const [text, setText] = useState('');
  const { copied, copyText } = useCopyFlag();

  const words = text
    .trim()
    .split(/[\s_-]+/)
    .filter(Boolean);

  const transforms = [
    { label: 'UPPERCASE', fn: () => text.toUpperCase() },
    { label: 'lowercase', fn: () => text.toLowerCase() },
    {
      label: 'Title Case',
      fn: () => text.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase()),
    },
    {
      label: 'Sentence case',
      fn: () => text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase()),
    },
    {
      label: 'camelCase',
      fn: () =>
        words
          .map((w, i) =>
            i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
          )
          .join(''),
    },
    {
      label: 'PascalCase',
      fn: () => words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(''),
    },
    { label: 'snake_case', fn: () => words.map((w) => w.toLowerCase()).join('_') },
    { label: 'kebab-case', fn: () => words.map((w) => w.toLowerCase()).join('-') },
    { label: 'CONSTANT_CASE', fn: () => words.map((w) => w.toUpperCase()).join('_') },
  ];

  return (
    <div className="space-y-4">
      <textarea
        rows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Enter text to transform..."
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-sm text-foreground focus:border-ring focus:outline-none"
      />
      <div className="flex flex-wrap gap-2">
        {transforms.map((t) => (
          <button
            key={t.label}
            onClick={() => setText(t.fn())}
            className="px-3.5 py-2 rounded-xl bg-surface-subtle hover:bg-indigo-600 border border-border text-xs font-semibold text-foreground hover:text-white transition"
          >
            {t.label}
          </button>
        ))}
        <CopyBtn copied={copied} onClick={() => copyText(text)} />
      </div>
    </div>
  );
}
