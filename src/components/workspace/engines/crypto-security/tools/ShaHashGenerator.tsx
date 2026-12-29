'use client';

import { useState, useEffect } from 'react';
import { Upload } from 'lucide-react';
import { HashRow, bytesToHex, digestBuffer, useCopyState } from '../shared';

// #62 SHA-256 / SHA-384 / SHA-512 Hash Generator
export default function ShaHashGenerator() {
  const { copiedKey, copyValue } = useCopyState();
  const [hashInput, setHashInput] = useState('Hello QuickTools Vault');
  const [hashFileName, setHashFileName] = useState<string | null>(null);
  const [shaHashes, setShaHashes] = useState({ sha256: '', sha384: '', sha512: '' });

  useEffect(() => {
    if (hashFileName) return;
    let active = true;
    const bytes = new TextEncoder().encode(hashInput);
    Promise.all([
      digestBuffer('SHA-256', bytes),
      digestBuffer('SHA-384', bytes),
      digestBuffer('SHA-512', bytes),
    ]).then(([s256, s384, s512]) => {
      if (active) {
        setShaHashes({
          sha256: bytesToHex(s256),
          sha384: bytesToHex(s384),
          sha512: bytesToHex(s512),
        });
      }
    });
    return () => {
      active = false;
    };
  }, [hashInput, hashFileName]);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setHashFileName(file.name);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const [s256, s384, s512] = await Promise.all([
      digestBuffer('SHA-256', bytes),
      digestBuffer('SHA-384', bytes),
      digestBuffer('SHA-512', bytes),
    ]);
    setShaHashes({
      sha256: bytesToHex(s256),
      sha384: bytesToHex(s384),
      sha512: bytesToHex(s512),
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {hashFileName ? `Hashing file: ${hashFileName}` : 'Type text below or upload any file'}
        </span>
        <div className="flex gap-2">
          {hashFileName && (
            <button
              onClick={() => setHashFileName(null)}
              className="text-xs text-indigo-400 hover:underline"
            >
              Switch back to text
            </button>
          )}
          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-indigo-400" /> Hash File
            <input
              type="file"
              onChange={(e) => handleFile(e.target.files?.[0])}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {!hashFileName && (
        <textarea
          rows={4}
          value={hashInput}
          onChange={(e) => setHashInput(e.target.value)}
          placeholder="Enter text to compute SHA digests..."
          className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-sm font-mono text-foreground focus:outline-none"
        />
      )}

      <div className="space-y-3">
        <HashRow
          label="SHA-256 (SubtleCrypto)"
          value={shaHashes.sha256}
          copied={copiedKey === 'sha256'}
          onCopy={() => copyValue(shaHashes.sha256, 'sha256')}
        />
        <HashRow
          label="SHA-384 (SubtleCrypto)"
          value={shaHashes.sha384}
          copied={copiedKey === 'sha384'}
          onCopy={() => copyValue(shaHashes.sha384, 'sha384')}
        />
        <HashRow
          label="SHA-512 (SubtleCrypto)"
          value={shaHashes.sha512}
          copied={copiedKey === 'sha512'}
          onCopy={() => copyValue(shaHashes.sha512, 'sha512')}
        />
      </div>
    </div>
  );
}
