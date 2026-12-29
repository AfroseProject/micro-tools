'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

// #40 URL Encoder / Decoder
export default function UrlEncoderDecoder() {
  const [codecInput, setCodecInput] = useState(
    'Hello QuickTools! https://example.com/?q=micro tools&v=2'
  );
  const [codecOutput, setCodecOutput] = useState('');
  const [codecError, setCodecError] = useState<string | null>(null);
  const { copied, copyText } = useCopyFlag();

  const run = (mode: 'encode' | 'decode') => {
    try {
      setCodecOutput(
        mode === 'encode' ? encodeURIComponent(codecInput) : decodeURIComponent(codecInput)
      );
      setCodecError(null);
    } catch {
      setCodecError('Malformed percent-encoded URI sequence.');
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        rows={4}
        value={codecInput}
        onChange={(e) => setCodecInput(e.target.value)}
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
      />
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => run('encode')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
        >
          URL Encode
        </button>
        <button
          onClick={() => run('decode')}
          className="px-4 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground"
        >
          URL Decode
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(codecOutput)} />
      </div>
      {codecError && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {codecError}
        </div>
      )}
      <textarea
        readOnly
        rows={4}
        value={codecOutput}
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-indigo-600 dark:text-indigo-400"
      />
    </div>
  );
}
