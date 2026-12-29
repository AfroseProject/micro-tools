'use client';

import { useState, useEffect } from 'react';
import { Upload, ShieldAlert } from 'lucide-react';
import { HashRow, bytesToHex, digestBuffer, md5Bytes, useCopyState } from '../shared';

// #63 MD5 / SHA-1 Legacy Checksum Generator (TC-QT-06)
export default function Md5Sha1Generator() {
  const { copiedKey, copyValue } = useCopyState();
  const [hashInput, setHashInput] = useState('Hello QuickTools Vault');
  const [hashFileName, setHashFileName] = useState<string | null>(null);
  const [legacyHashes, setLegacyHashes] = useState({ md5: '', sha1: '' });

  useEffect(() => {
    if (hashFileName) return;
    let active = true;
    const bytes = new TextEncoder().encode(hashInput);
    const md5 = md5Bytes(bytes);
    digestBuffer('SHA-1', bytes).then((s1) => {
      if (active) {
        setLegacyHashes({ md5, sha1: bytesToHex(s1) });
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
    const md5 = md5Bytes(bytes);
    const sha1 = bytesToHex(await digestBuffer('SHA-1', bytes));
    setLegacyHashes({ md5, sha1 });
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-2.5 bg-amber-500/10 border border-amber-500/30 rounded-2xl p-3.5 text-xs text-amber-200">
        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          <strong>Legacy Checksum Only — Not for Security:</strong> MD5 is computed via a local
          pure-TypeScript RFC 1321 implementation (Web Crypto <code>SubtleCrypto</code> excludes
          MD5); SHA-1 uses <code>SubtleCrypto</code>. Both algorithms are cryptographically broken
          and must not be used for passwords, signatures, or security proofs—use{' '}
          <strong>SHA-256/512</strong> or <strong>Bcrypt</strong> instead.
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          {hashFileName
            ? `Hashing file: ${hashFileName}`
            : 'For file integrity checksums and legacy compatibility only'}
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
          placeholder="Enter string to compute legacy checksums..."
          className="w-full bg-surface-subtle border border-border focus:border-ring rounded-2xl p-4 text-sm font-mono text-foreground focus:outline-none"
        />
      )}

      <div className="space-y-3">
        <HashRow
          label="MD5 (128-bit • Pure-TS RFC 1321 — Legacy Checksum Only)"
          value={legacyHashes.md5}
          copied={copiedKey === 'md5'}
          onCopy={() => copyValue(legacyHashes.md5, 'md5')}
        />
        <HashRow
          label="SHA-1 (160-bit • SubtleCrypto — Legacy Checksum Only)"
          value={legacyHashes.sha1}
          copied={copiedKey === 'sha1'}
          onCopy={() => copyValue(legacyHashes.sha1, 'sha1')}
        />
      </div>
    </div>
  );
}
