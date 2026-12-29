'use client';

import { useState } from 'react';
import bcrypt from 'bcryptjs';
import { HashRow, bytesToBase64, digestBuffer, useCopyState } from '../shared';

// #70 HTPASSWD Password Generator
export default function HtpasswdGenerator() {
  const { copiedKey, copyValue } = useCopyState();
  const [htUser, setHtUser] = useState('admin');
  const [htPass, setHtPass] = useState('');
  const [htAlgo, setHtAlgo] = useState<'bcrypt' | 'sha1'>('bcrypt');
  const [htLine, setHtLine] = useState('');
  const [htBusy, setHtBusy] = useState(false);

  const generateHtpasswd = async () => {
    if (!htUser.trim() || !htPass) return;
    setHtBusy(true);
    try {
      if (htAlgo === 'bcrypt') {
        const hashed = await bcrypt.hash(htPass, 10);
        setHtLine(`${htUser.trim()}:${hashed.replace(/^\$2a\$/, '$2y$')}`);
      } else {
        const shaBytes = await digestBuffer('SHA-1', new TextEncoder().encode(htPass));
        setHtLine(`${htUser.trim()}:{SHA}${bytesToBase64(shaBytes)}`);
      }
    } finally {
      setHtBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Username</label>
          <input
            value={htUser}
            onChange={(e) => setHtUser(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Password</label>
          <input
            type="password"
            value={htPass}
            onChange={(e) => setHtPass(e.target.value)}
            placeholder="Enter password"
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Format</label>
          <select
            value={htAlgo}
            onChange={(e) => setHtAlgo(e.target.value as 'bcrypt' | 'sha1')}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          >
            <option value="bcrypt">Bcrypt ($2y$ — Apache 2.4+ / Nginx)</option>
            <option value="sha1">SHA-1 ({'{SHA}'} — Legacy)</option>
          </select>
        </div>
      </div>

      <button
        onClick={generateHtpasswd}
        disabled={htBusy || !htUser.trim() || !htPass}
        className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white transition"
      >
        {htBusy ? 'Generating...' : 'Generate .htpasswd Entry'}
      </button>

      {htLine && (
        <HashRow
          label=".htpasswd Line"
          value={htLine}
          copied={copiedKey === 'ht'}
          onCopy={() => copyValue(htLine, 'ht')}
        />
      )}
    </div>
  );
}
