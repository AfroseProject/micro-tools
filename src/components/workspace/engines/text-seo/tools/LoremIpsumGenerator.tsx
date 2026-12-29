'use client';

import { useState } from 'react';
import { CopyBtn, DUMMY_SENTENCES, useCopyFlag } from '../shared';

// #88 Placeholder / Dummy Text Generator
export default function LoremIpsumGenerator() {
  const [paraCount, setParaCount] = useState(3);
  const [sentencesPerPara, setSentencesPerPara] = useState(4);
  const { copied, copyText } = useCopyFlag();

  const generated = Array.from({ length: paraCount }, (_, pIdx) =>
    Array.from(
      { length: sentencesPerPara },
      (_, sIdx) => DUMMY_SENTENCES[(pIdx * sentencesPerPara + sIdx) % DUMMY_SENTENCES.length]
    ).join(' ')
  ).join('\n\n');

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Paragraphs: {paraCount}</label>
          <input
            type="range"
            min={1}
            max={10}
            value={paraCount}
            onChange={(e) => setParaCount(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">
            Sentences per Paragraph: {sentencesPerPara}
          </label>
          <input
            type="range"
            min={2}
            max={8}
            value={sentencesPerPara}
            onChange={(e) => setSentencesPerPara(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
      </div>
      <textarea
        readOnly
        rows={8}
        value={generated}
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-sm text-foreground leading-relaxed"
      />
      <CopyBtn copied={copied} onClick={() => copyText(generated)} />
    </div>
  );
}
