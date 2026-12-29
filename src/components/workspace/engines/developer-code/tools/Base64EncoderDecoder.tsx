'use client';

import { useState } from 'react';
import { CopyBtn, base64ToUtf8, useCopyFlag, utf8ToBase64 } from '../shared';

// #39 Base64 Encoder / Decoder
export default function Base64EncoderDecoder() {
  const [codecInput, setCodecInput] = useState(
    'Hello QuickTools! https://example.com/?q=micro tools&v=2'
  );
  const [codecOutput, setCodecOutput] = useState('');
  const [codecError, setCodecError] = useState<string | null>(null);
  const { copied, copyText } = useCopyFlag();

  const run = (mode: 'encode' | 'decode') => {
    try {
      setCodecOutput(mode === 'encode' ? utf8ToBase64(codecInput) : base64ToUtf8(codecInput));
      setCodecError(null);
    } catch {
      setCodecError('Invalid Base64 string. Ensure there are no malformed characters.');
    }
  };

  return (
    <div className="space-y-4">
      <textarea
        rows={5}
        value={codecInput}
        onChange={(e) => setCodecInput(e.target.value)}
        placeholder="Enter plaintext or Base64 string..."
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
      />
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => run('encode')}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
        >
          Encode to Base64
        </button>
        <button
          onClick={() => run('decode')}
          className="px-4 py-2 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground"
        >
          Decode from Base64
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
        rows={5}
        value={codecOutput}
        placeholder="Result..."
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-400"
      />
    </div>
  );
}
