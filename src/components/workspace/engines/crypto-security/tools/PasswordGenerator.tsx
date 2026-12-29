'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyBtn, ToggleCheck, randomInt, useCopyState } from '../shared';

// #61 Client-Side Password Generator
export default function PasswordGenerator() {
  const { copiedKey, copyValue } = useCopyState();
  const [pwLength, setPwLength] = useState(20);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwLower, setPwLower] = useState(true);
  const [pwNumbers, setPwNumbers] = useState(true);
  const [pwSymbols, setPwSymbols] = useState(true);
  const [pwExcludeAmbiguous, setPwExcludeAmbiguous] = useState(true);
  const [generatedPw, setGeneratedPw] = useState('');

  const regeneratePassword = useCallback(() => {
    let upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let lower = 'abcdefghijklmnopqrstuvwxyz';
    let nums = '0123456789';
    const syms = '!@#$%^&*()-_=+[]{}|;:,.<>?';

    if (pwExcludeAmbiguous) {
      upper = upper.replace(/[IO]/g, '');
      lower = lower.replace(/[lo]/g, '');
      nums = nums.replace(/[01]/g, '');
    }

    const pools: string[] = [];
    if (pwUpper) pools.push(upper);
    if (pwLower) pools.push(lower);
    if (pwNumbers) pools.push(nums);
    if (pwSymbols) pools.push(syms);
    if (pools.length === 0) {
      setGeneratedPw('');
      return;
    }

    const combined = pools.join('');
    const chars: string[] = [];
    pools.forEach((pool) => {
      if (chars.length < pwLength) {
        chars.push(pool[randomInt(pool.length)]);
      }
    });
    while (chars.length < pwLength) {
      chars.push(combined[randomInt(combined.length)]);
    }
    for (let i = chars.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    setGeneratedPw(chars.join(''));
  }, [pwLength, pwUpper, pwLower, pwNumbers, pwSymbols, pwExcludeAmbiguous]);

  useEffect(() => {
    regeneratePassword();
  }, [regeneratePassword]);

  const poolSize =
    (pwUpper ? (pwExcludeAmbiguous ? 24 : 26) : 0) +
    (pwLower ? (pwExcludeAmbiguous ? 24 : 26) : 0) +
    (pwNumbers ? (pwExcludeAmbiguous ? 8 : 10) : 0) +
    (pwSymbols ? 26 : 0);
  const entropy = poolSize > 0 ? Math.round(pwLength * Math.log2(poolSize)) : 0;

  return (
    <div className="space-y-6">
      <div className="bg-surface-subtle border border-border rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <code className="text-lg sm:text-xl font-mono text-emerald-400 break-all">
          {generatedPw || 'Select at least one character set'}
        </code>
        <div className="flex gap-2 shrink-0">
          <button
            onClick={regeneratePassword}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Regenerate
          </button>
          <CopyBtn copied={copiedKey === 'pw'} onClick={() => copyValue(generatedPw, 'pw')} />
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
            <span>Password Length: {pwLength} characters</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">~{entropy} bits entropy</span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={pwLength}
            onChange={(e) => setPwLength(Number(e.target.value))}
            className="w-full accent-indigo-500"
          />
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <ToggleCheck label="Uppercase (A–Z)" checked={pwUpper} onChange={setPwUpper} />
          <ToggleCheck label="Lowercase (a–z)" checked={pwLower} onChange={setPwLower} />
          <ToggleCheck label="Numbers (0–9)" checked={pwNumbers} onChange={setPwNumbers} />
          <ToggleCheck label="Symbols (!@#$%)" checked={pwSymbols} onChange={setPwSymbols} />
          <ToggleCheck
            label="Exclude Ambiguous (I, l, 1, O, 0)"
            checked={pwExcludeAmbiguous}
            onChange={setPwExcludeAmbiguous}
          />
        </div>
      </div>
    </div>
  );
}
