'use client';

import { useState } from 'react';
import bcrypt from 'bcryptjs';
import { ShieldCheck, ShieldAlert } from 'lucide-react';
import { HashRow, useCopyState } from '../shared';

// #64 Bcrypt Hash Generator & Verifier
export default function BcryptGeneratorVerifier() {
  const { copiedKey, copyValue } = useCopyState();
  const [bcryptPlain, setBcryptPlain] = useState('MySuperSecret!2026');
  const [bcryptRounds, setBcryptRounds] = useState(10);
  const [bcryptHash, setBcryptHash] = useState('');
  const [bcryptVerifyInput, setBcryptVerifyInput] = useState('');
  const [bcryptVerifyHash, setBcryptVerifyHash] = useState('');
  const [bcryptMatch, setBcryptMatch] = useState<boolean | null>(null);
  const [bcryptBusy, setBcryptBusy] = useState(false);

  const handleGenerate = async () => {
    if (!bcryptPlain) return;
    setBcryptBusy(true);
    try {
      const hashed = await bcrypt.hash(bcryptPlain, bcryptRounds);
      setBcryptHash(hashed);
      setBcryptVerifyHash(hashed);
      setBcryptVerifyInput(bcryptPlain);
      setBcryptMatch(null);
    } finally {
      setBcryptBusy(false);
    }
  };

  const handleVerify = async () => {
    if (!bcryptVerifyInput || !bcryptVerifyHash) return;
    setBcryptBusy(true);
    try {
      const ok = await bcrypt.compare(bcryptVerifyInput, bcryptVerifyHash.trim());
      setBcryptMatch(ok);
    } catch {
      setBcryptMatch(false);
    } finally {
      setBcryptBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <h3 className="text-sm font-bold text-foreground">1. Generate Salted Bcrypt Hash</h3>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            value={bcryptPlain}
            onChange={(e) => setBcryptPlain(e.target.value)}
            placeholder="Plaintext password"
            className="sm:col-span-2 bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground"
          />
          <select
            value={bcryptRounds}
            onChange={(e) => setBcryptRounds(Number(e.target.value))}
            className="bg-surface-subtle border border-border rounded-xl px-3 py-2.5 text-xs text-foreground"
          >
            <option value={8}>Cost Factor: 8 (Fast)</option>
            <option value={10}>Cost Factor: 10 (Standard)</option>
            <option value={12}>Cost Factor: 12 (Strong)</option>
          </select>
        </div>
        <button
          onClick={handleGenerate}
          disabled={bcryptBusy}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition"
        >
          {bcryptBusy ? 'Hashing...' : 'Generate Bcrypt Hash'}
        </button>

        {bcryptHash && (
          <HashRow
            label="Bcrypt Output"
            value={bcryptHash}
            copied={copiedKey === 'bcrypt'}
            onCopy={() => copyValue(bcryptHash, 'bcrypt')}
          />
        )}
      </div>

      <div className="border-t border-border pt-6 space-y-4">
        <h3 className="text-sm font-bold text-foreground">2. Verify Password Against Hash</h3>
        <input
          value={bcryptVerifyInput}
          onChange={(e) => {
            setBcryptVerifyInput(e.target.value);
            setBcryptMatch(null);
          }}
          placeholder="Candidate plaintext password"
          className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground"
        />
        <input
          value={bcryptVerifyHash}
          onChange={(e) => {
            setBcryptVerifyHash(e.target.value);
            setBcryptMatch(null);
          }}
          placeholder="$2a$10$..."
          className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground"
        />
        <button
          onClick={handleVerify}
          disabled={bcryptBusy}
          className="px-4 py-2.5 rounded-xl bg-surface-subtle hover:bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground transition"
        >
          Verify Match
        </button>

        {bcryptMatch !== null && (
          <div
            className={`flex items-center gap-2 p-3.5 rounded-xl text-xs font-semibold border ${
              bcryptMatch
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}
          >
            {bcryptMatch ? (
              <>
                <ShieldCheck className="w-4 h-4" /> Verified: Password matches this bcrypt hash.
              </>
            ) : (
              <>
                <ShieldAlert className="w-4 h-4" /> Mismatch: Password does not match the hash.
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
