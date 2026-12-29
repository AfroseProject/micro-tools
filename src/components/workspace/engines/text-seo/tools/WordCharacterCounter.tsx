'use client';

import { useState } from 'react';
import { Metric } from '../shared';

// #86 Word, Character & Sentence Counter
export default function WordCharacterCounter() {
  const [text, setText] = useState('');

  const words = text.trim() ? text.trim().split(/\s+/) : [];
  const chars = text.length;
  const charsNoSpaces = text.replace(/\s/g, '').length;
  const sentences = text.trim()
    ? text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length
    : 0;
  const paragraphs = text.trim()
    ? text.split(/\n+/).filter((p) => p.trim().length > 0).length
    : 0;
  const readMin = words.length > 0 ? Math.max(1, Math.ceil(words.length / 225)) : 0;

  const freq: Record<string, number> = {};
  words.forEach((w) => {
    const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (clean.length > 2) freq[clean] = (freq[clean] || 0) + 1;
  });
  const topWords = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <textarea
        rows={7}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your article, essay, or copy here..."
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-sm text-foreground focus:outline-none"
      />
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Metric label="Words" value={words.length} />
        <Metric label="Characters" value={chars} />
        <Metric label="No Spaces" value={charsNoSpaces} />
        <Metric label="Sentences" value={sentences} />
        <Metric label="Paragraphs" value={paragraphs} />
        <Metric label="Read Time" value={`${readMin} min`} />
      </div>
      {topWords.length > 0 && (
        <div className="bg-surface-subtle border border-border rounded-2xl p-4 space-y-2">
          <div className="text-xs font-semibold text-muted-foreground">Top Keyword Density</div>
          <div className="flex flex-wrap gap-2">
            {topWords.map(([word, count]) => (
              <span
                key={word}
                className="text-xs font-mono px-2.5 py-1 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400"
              >
                {word}: {count} ({((count / words.length) * 100).toFixed(1)}%)
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
