'use client';

import { useState } from 'react';
import cronstrue from 'cronstrue';
import { CopyBtn, useCopyFlag } from '../shared';

// #47 Crontab Expression Generator & Humanizer
export default function CrontabGenerator() {
  const [cronExpr, setCronExpr] = useState('*/15 * * * *');
  const { copied, copyText } = useCopyFlag();

  let human = '';
  let cronErr: string | null = null;
  try {
    human = cronstrue.toString(cronExpr.trim());
  } catch (err) {
    cronErr = err instanceof Error ? err.message : 'Invalid cron expression';
  }

  const presets = [
    { label: 'Every 5 mins', expr: '*/5 * * * *' },
    { label: 'Hourly', expr: '0 * * * *' },
    { label: 'Daily at 2 AM', expr: '0 2 * * *' },
    { label: 'Weekdays 9 AM', expr: '0 9 * * 1-5' },
    { label: '1st of Month', expr: '0 0 1 * *' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <input
          value={cronExpr}
          onChange={(e) => setCronExpr(e.target.value)}
          className="flex-1 bg-surface-subtle border border-border focus:border-ring rounded-xl px-4 py-3 text-base font-mono text-foreground focus:outline-none"
        />
        <CopyBtn copied={copied} onClick={() => copyText(cronExpr)} />
      </div>

      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <button
            key={p.label}
            onClick={() => setCronExpr(p.expr)}
            className="px-3 py-1.5 rounded-xl bg-surface-subtle hover:bg-indigo-600 border border-border text-xs text-muted-foreground hover:text-foreground transition"
          >
            {p.label}
          </button>
        ))}
      </div>

      {cronErr ? (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-4 rounded-2xl">
          {cronErr}
        </div>
      ) : (
        <div className="bg-indigo-950/30 border border-indigo-500/30 rounded-2xl p-5">
          <div className="text-xs text-indigo-400 font-semibold">Human-Readable Schedule</div>
          <div className="text-lg font-bold text-foreground mt-1">{human}</div>
        </div>
      )}
    </div>
  );
}
