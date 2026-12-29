'use client';

import { useState } from 'react';
import { CopyBtn, StatCard, useCopyFlag } from '../shared';

// #54 Chmod Permissions Calculator
export default function ChmodCalculator() {
  const [perms, setPerms] = useState({
    owner: [true, true, true],
    group: [true, false, true],
    public: [true, false, true],
  });
  const { copied, copyText } = useCopyFlag();

  const calcOctal = (arr: boolean[]) => (arr[0] ? 4 : 0) + (arr[1] ? 2 : 0) + (arr[2] ? 1 : 0);
  const calcSym = (arr: boolean[]) =>
    `${arr[0] ? 'r' : '-'}${arr[1] ? 'w' : '-'}${arr[2] ? 'x' : '-'}`;

  const octal = `${calcOctal(perms.owner)}${calcOctal(perms.group)}${calcOctal(perms.public)}`;
  const symbolic = `${calcSym(perms.owner)}${calcSym(perms.group)}${calcSym(perms.public)}`;
  const cmd = `chmod ${octal} filename`;

  const togglePerm = (role: 'owner' | 'group' | 'public', idx: number) => {
    setPerms((prev) => ({
      ...prev,
      [role]: prev[role].map((v, i) => (i === idx ? !v : v)),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        {(['owner', 'group', 'public'] as const).map((role) => (
          <div key={role} className="bg-surface-subtle border border-border rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-bold uppercase text-indigo-400">{role}</div>
            {['Read (4)', 'Write (2)', 'Execute (1)'].map((label, idx) => (
              <label key={label} className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                <input
                  type="checkbox"
                  checked={perms[role][idx]}
                  onChange={() => togglePerm(role, idx)}
                  className="accent-indigo-500"
                />
                {label}
              </label>
            ))}
          </div>
        ))}
      </div>

      <div className="grid sm:grid-cols-3 gap-4 items-center">
        <StatCard label="Octal Value" value={octal} />
        <StatCard label="Symbolic Notation" value={symbolic} />
        <div className="bg-surface-subtle border border-border rounded-2xl p-4 flex items-center justify-between gap-2">
          <code className="text-xs font-mono text-emerald-400">{cmd}</code>
          <CopyBtn copied={copied} onClick={() => copyText(cmd)} />
        </div>
      </div>
    </div>
  );
}
