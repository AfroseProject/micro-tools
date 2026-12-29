'use client';

import { useState } from 'react';
import { formatCrackTime } from '../shared';

// #69 Password Strength Meter & Audit
export default function PasswordStrengthMeter() {
  const [auditPw, setAuditPw] = useState('');

  const hasLower = /[a-z]/.test(auditPw);
  const hasUpper = /[A-Z]/.test(auditPw);
  const hasDigit = /\d/.test(auditPw);
  const hasSymbol = /[^A-Za-z0-9]/.test(auditPw);

  let charset = 0;
  if (hasLower) charset += 26;
  if (hasUpper) charset += 26;
  if (hasDigit) charset += 10;
  if (hasSymbol) charset += 33;

  const rawEntropy = auditPw.length > 0 && charset > 0 ? auditPw.length * Math.log2(charset) : 0;
  const warnings: string[] = [];
  if (auditPw.length > 0 && auditPw.length < 12) warnings.push('Shorter than 12 characters');
  if (/(.)\1{2,}/.test(auditPw)) warnings.push('Contains 3+ repeated characters in a row');
  if (/1234|abcd|qwerty|password|admin/i.test(auditPw)) {
    warnings.push('Contains a common keyboard or dictionary pattern');
  }

  const effectiveEntropy = Math.max(0, rawEntropy - warnings.length * 14);
  const combinations = Math.pow(2, effectiveEntropy);
  const score =
    auditPw.length === 0
      ? 0
      : effectiveEntropy < 35
      ? 1
      : effectiveEntropy < 55
      ? 2
      : effectiveEntropy < 75
      ? 3
      : 4;
  const labels = ['Enter a password', 'Very Weak', 'Fair', 'Strong', 'Very Strong'];
  const barColors = [
    'bg-surface-subtle',
    'bg-rose-500',
    'bg-amber-500',
    'bg-emerald-500',
    'bg-indigo-500',
  ];

  return (
    <div className="space-y-6">
      <input
        type="text"
        value={auditPw}
        onChange={(e) => setAuditPw(e.target.value)}
        placeholder="Type any password to audit strength locally (never sent over network)..."
        className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-4 py-3 text-sm font-mono text-foreground focus:outline-none"
      />

      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="font-bold text-foreground">{labels[score]}</span>
          <span className="font-mono text-muted-foreground">
            {effectiveEntropy.toFixed(1)} effective bits
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2 h-2">
          {[1, 2, 3, 4].map((lvl) => (
            <div
              key={lvl}
              className={`rounded-full transition ${
                score >= lvl ? barColors[score] : 'bg-surface-subtle'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-surface-subtle border border-border rounded-2xl p-4">
          <div className="text-[11px] text-muted-foreground">Online Rate-Limited (100/sec)</div>
          <div className="text-sm font-bold text-foreground mt-1">
            {auditPw ? formatCrackTime(combinations / 100) : '—'}
          </div>
        </div>
        <div className="bg-surface-subtle border border-border rounded-2xl p-4">
          <div className="text-[11px] text-muted-foreground">Offline Bcrypt (10k/sec)</div>
          <div className="text-sm font-bold text-foreground mt-1">
            {auditPw ? formatCrackTime(combinations / 1e4) : '—'}
          </div>
        </div>
        <div className="bg-surface-subtle border border-border rounded-2xl p-4">
          <div className="text-[11px] text-muted-foreground">Offline Fast GPU (10B/sec)</div>
          <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            {auditPw ? formatCrackTime(combinations / 1e10) : '—'}
          </div>
        </div>
      </div>

      {warnings.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-1 text-xs text-amber-600 dark:text-amber-400">
          {warnings.map((w) => (
            <div key={w}>• {w}</div>
          ))}
        </div>
      )}
    </div>
  );
}
