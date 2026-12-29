'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyBtn, DICEWARE_WORDS, ToggleCheck, randomInt, useCopyState } from '../shared';

// #68 Diceware Passphrase Generator
export default function DicewarePassphraseGenerator() {
  const { copiedKey, copyValue } = useCopyState();
  const [diceWordsCount, setDiceWordsCount] = useState(5);
  const [diceSep, setDiceSep] = useState('-');
  const [diceCap, setDiceCap] = useState(true);
  const [diceNum, setDiceNum] = useState(true);
  const [passphrase, setPassphrase] = useState('');

  const regeneratePassphrase = useCallback(() => {
    const picked = Array.from({ length: diceWordsCount }, () => {
      const w = DICEWARE_WORDS[randomInt(DICEWARE_WORDS.length)];
      return diceCap ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    });
    if (diceNum) {
      const idx = randomInt(picked.length);
      picked[idx] = `${picked[idx]}${randomInt(90) + 10}`;
    }
    setPassphrase(picked.join(diceSep));
  }, [diceWordsCount, diceSep, diceCap, diceNum]);

  useEffect(() => {
    regeneratePassphrase();
  }, [regeneratePassphrase]);

  const entropyBits = Math.round(
    diceWordsCount * Math.log2(DICEWARE_WORDS.length) + (diceNum ? Math.log2(90) : 0)
  );

  return (
    <div className="space-y-6">
      <div className="bg-surface-subtle border border-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <code className="text-lg font-mono text-indigo-600 dark:text-indigo-400 break-all">{passphrase}</code>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={regeneratePassphrase}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> New Phrase
          </button>
          <CopyBtn copied={copiedKey === 'dice'} onClick={() => copyValue(passphrase, 'dice')} />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Word Count: {diceWordsCount}</span>
            <span className="font-mono text-emerald-400">~{entropyBits} bits entropy</span>
          </div>
          <input
            type="range"
            min={3}
            max={10}
            value={diceWordsCount}
            onChange={(e) => setDiceWordsCount(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Separator</label>
          <select
            value={diceSep}
            onChange={(e) => setDiceSep(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs text-foreground"
          >
            <option value="-">Hyphen (-)</option>
            <option value=" ">Space ( )</option>
            <option value=".">Period (.)</option>
            <option value="_">Underscore (_)</option>
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 text-xs">
        <ToggleCheck label="Capitalize Words" checked={diceCap} onChange={setDiceCap} />
        <ToggleCheck label="Include Random 2-Digit Number" checked={diceNum} onChange={setDiceNum} />
      </div>
    </div>
  );
}
