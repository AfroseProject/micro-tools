'use client';

import { useState, useMemo } from 'react';
import type { ConverterToolSpec, ConverterUnitSpec } from '@/config/tools';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { AlertTriangle, ArrowLeftRight, Check, Copy } from 'lucide-react';

function convertUnits(
  value: number,
  from: ConverterUnitSpec,
  to: ConverterUnitSpec
): number {
  if (!Number.isFinite(value) || to.toBaseFactor === 0) return NaN;
  const fromOffset = from.toBaseOffset ?? 0;
  const toOffset = to.toBaseOffset ?? 0;
  const base = (value + fromOffset) * from.toBaseFactor;
  return base / to.toBaseFactor - toOffset;
}

function formatConverted(value: number, precision: 'auto' | number): string {
  if (!Number.isFinite(value)) return '—';
  if (precision === 'auto') {
    const abs = Math.abs(value);
    if (abs !== 0 && (abs < 0.0001 || abs >= 1e9)) {
      return value.toExponential(4);
    }
    return Number(value.toFixed(6)).toLocaleString(undefined, {
      maximumFractionDigits: 6,
    });
  }
  return value.toLocaleString(undefined, {
    minimumFractionDigits: precision,
    maximumFractionDigits: precision,
  });
}

export default function UnitConverterEngine({
  spec,
}: {
  spec: ConverterToolSpec;
}) {
  const [rawValue, setRawValue] = useState(String(spec.defaultValue));
  const [fromId, setFromId] = useState(spec.defaultFrom);
  const [toId, setToId] = useState(spec.defaultTo);
  const [precision, setPrecision] = useState<'auto' | 2 | 4 | 6>('auto');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const numericValue = useMemo(() => {
    const parsed = Number(rawValue);
    return Number.isFinite(parsed) ? parsed : NaN;
  }, [rawValue]);

  const fromUnit = useMemo(
    () => spec.units.find((u) => u.id === fromId) ?? spec.units[0],
    [spec.units, fromId]
  );

  const toUnit = useMemo(
    () => spec.units.find((u) => u.id === toId) ?? spec.units[Math.min(1, spec.units.length - 1)],
    [spec.units, toId]
  );

  const primaryResult = useMemo(() => {
    if (!fromUnit || !toUnit) return NaN;
    return convertUnits(numericValue, fromUnit, toUnit);
  }, [numericValue, fromUnit, toUnit]);

  const allConversions = useMemo(() => {
    if (!fromUnit) return [];
    return spec.units.map((unit) => {
      const val = convertUnits(numericValue, fromUnit, unit);
      return {
        unit,
        value: val,
        formatted: formatConverted(val, precision),
      };
    });
  }, [numericValue, fromUnit, spec.units, precision]);

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const handleCopy = async (text: string, key: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const primaryDisplay = `${formatConverted(primaryResult, precision)} ${toUnit?.symbol ?? ''}`.trim();

  return (
    <div className="space-y-6">
      {spec.disclaimer && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{spec.disclaimer}</span>
        </div>
      )}

      {/* Input & Unit Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto_1fr] gap-3 items-end">
        <div className="space-y-1.5">
          <label htmlFor="qt-conv-value" className="block text-xs font-medium text-muted-foreground">
            Value
          </label>
          <Input
            id="qt-conv-value"
            data-state-key="value"
            type="number"
            step="any"
            value={rawValue}
            onChange={(e) => setRawValue(e.target.value)}
            className="font-mono tabular-nums"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="qt-conv-from" className="block text-xs font-medium text-muted-foreground">
            From Unit
          </label>
          <Select
            id="qt-conv-from"
            data-state-key="from"
            value={fromId}
            onChange={(e) => setFromId(e.target.value)}
          >
            {spec.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </Select>
        </div>

        <Button
          variant="outline"
          size="md"
          onClick={handleSwap}
          aria-label="Swap source and target units"
          title="Swap units"
          className="justify-center"
        >
          <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          <span className="md:hidden">Swap</span>
        </Button>

        <div className="space-y-1.5">
          <label htmlFor="qt-conv-to" className="block text-xs font-medium text-muted-foreground">
            To Unit
          </label>
          <Select
            id="qt-conv-to"
            data-state-key="to"
            value={toId}
            onChange={(e) => setToId(e.target.value)}
          >
            {spec.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Main Conversion Highlight Card + Precision Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-stretch justify-between gap-4">
        <div
          data-share-metric="true"
          className="flex-1 p-5 rounded-xl border bg-indigo-500/10 border-indigo-500/35 flex flex-col justify-between gap-1"
        >
          <div className="text-xs text-muted-foreground">
            {rawValue || '0'} {fromUnit?.symbol} equals
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400 break-all">
            {primaryDisplay}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-2 sm:w-52">
          <div className="space-y-1">
            <span className="block text-[11px] font-medium text-muted-foreground">Precision</span>
            <div className="grid grid-cols-4 gap-1">
              {(['auto', 2, 4, 6] as const).map((p) => (
                <button
                  key={String(p)}
                  type="button"
                  onClick={() => setPrecision(p)}
                  className={`h-8 rounded-lg border text-xs font-mono font-semibold cursor-pointer transition ${
                    precision === p
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-surface-subtle text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {p === 'auto' ? 'Auto' : `.${p}`}
                </button>
              ))}
            </div>
          </div>

          <Button
            variant="primary"
            size="sm"
            onClick={() => handleCopy(primaryDisplay, 'primary')}
            className="w-full justify-center"
          >
            {copiedKey === 'primary' ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {copiedKey === 'primary' ? 'Copied Result' : 'Copy Result'}
          </Button>
        </div>
      </div>

      {/* All-Units Comparison Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="px-4 py-2.5 bg-surface-subtle border-b border-border text-xs font-semibold text-foreground">
          All-Units Comparison
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground bg-surface-subtle/50">
                <th className="py-2.5 px-4 font-semibold">Unit</th>
                <th className="py-2.5 px-4 font-semibold">Converted Value</th>
                <th className="py-2.5 px-4 font-semibold text-right">Copy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {allConversions.map(({ unit, formatted }) => {
                const rowText = `${formatted} ${unit.symbol}`;
                return (
                  <tr key={unit.id} className="hover:bg-surface-hover/40 transition">
                    <td className="py-2.5 px-4 font-medium text-foreground">
                      {unit.label}{' '}
                      <span className="font-mono text-muted-foreground">({unit.symbol})</span>
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-foreground">
                      {rowText}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(rowText, unit.id)}
                      >
                        {copiedKey === unit.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" aria-hidden="true" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
