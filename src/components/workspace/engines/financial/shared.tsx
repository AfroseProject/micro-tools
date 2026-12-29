'use client';

import { Input } from '@/components/ui/Input';

export function Field({
  label,
  value,
  onChange,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</label>
      <Input
        type="number"
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className="font-mono tabular-nums"
      />
    </div>
  );
}

export function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      data-share-metric="true"
      className={`p-4 rounded-xl border transition ${
        highlight
          ? 'bg-indigo-500/10 border-indigo-500/35'
          : 'bg-surface-subtle border-border'
      }`}
    >
      <div className="text-xs text-muted-foreground">{label}</div>
      <div
        className={`text-xl font-bold mt-1 font-mono tabular-nums tracking-tight ${
          highlight ? 'text-indigo-600 dark:text-indigo-400' : 'text-foreground'
        }`}
      >
        {value}
      </div>
    </div>
  );
}