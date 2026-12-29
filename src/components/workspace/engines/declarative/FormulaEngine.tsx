'use client';

import { useState, useMemo } from 'react';
import type { FormulaToolSpec } from '@/config/tools';
import { evaluateSafeFormula } from '@/lib/math/safe-expression';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AlertTriangle, Check, Copy, RotateCcw, Info } from 'lucide-react';

function buildInitialValues(spec: FormulaToolSpec): Record<string, string> {
  const init: Record<string, string> = {};
  for (const inp of spec.inputs) {
    init[inp.key] = String(inp.defaultValue);
  }
  return init;
}

function formatMetricNumber(value: number, decimals = 2, unit?: string): string {
  if (!Number.isFinite(value)) return '—';
  const formatted = value.toLocaleString(undefined, {
    minimumFractionDigits: decimals === 0 ? 0 : Math.min(decimals, 2),
    maximumFractionDigits: decimals,
  });
  if (!unit) return formatted;
  if (unit === '$' || unit === '€' || unit === '£' || unit === '₹') {
    return `${unit}${formatted}`;
  }
  if (unit === '%') {
    return `${formatted}%`;
  }
  return `${formatted} ${unit}`;
}

export default function FormulaEngine({
  toolName,
  spec,
}: {
  toolName: string;
  spec: FormulaToolSpec;
}) {
  const [rawValues, setRawValues] = useState<Record<string, string>>(() =>
    buildInitialValues(spec)
  );
  const [copied, setCopied] = useState(false);

  const evaluatedOutputs = useMemo(() => {
    const scope: Record<string, number> = {};
    for (const inp of spec.inputs) {
      const parsed = Number(rawValues[inp.key]);
      scope[inp.key] = Number.isFinite(parsed) ? parsed : 0;
    }

    return spec.outputs.map((out) => {
      const val = evaluateSafeFormula(out.formula, scope);
      if (Number.isFinite(val)) {
        scope[out.key] = val;
      }
      const display = formatMetricNumber(val, out.decimals ?? 2, out.unit);
      return {
        ...out,
        value: val,
        display,
      };
    });
  }, [rawValues, spec]);

  const handleCopySummary = async () => {
    const lines = [
      `${toolName} — Local Calculation Summary`,
      '--- Inputs ---',
      ...spec.inputs.map(
        (inp) => `${inp.label}: ${rawValues[inp.key] ?? ''}${inp.unit ? ` ${inp.unit}` : ''}`
      ),
      '--- Results ---',
      ...evaluatedOutputs.map((out) => `${out.label}: ${out.display}`),
    ];
    const ok = await copyToClipboard(lines.join('\n'));
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleReset = () => {
    setRawValues(buildInitialValues(spec));
  };

  return (
    <div className="space-y-6">
      {spec.disclaimer && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{spec.disclaimer}</span>
        </div>
      )}

      {/* Inputs Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {spec.inputs.map((inp) => (
          <div key={inp.key} className="space-y-1.5">
            <label
              htmlFor={`qt-formula-${inp.key}`}
              className="flex items-center justify-between text-xs font-medium text-muted-foreground"
            >
              <span>{inp.label}</span>
              {inp.unit && <span className="font-mono text-[11px]">{inp.unit}</span>}
            </label>
            {inp.type === 'select' && inp.options ? (
              <Select
                id={`qt-formula-${inp.key}`}
                data-state-key={inp.key}
                value={rawValues[inp.key] ?? String(inp.defaultValue)}
                onChange={(e) =>
                  setRawValues((prev) => ({ ...prev, [inp.key]: e.target.value }))
                }
              >
                {inp.options.map((opt) => (
                  <option key={String(opt.value)} value={String(opt.value)}>
                    {opt.label}
                  </option>
                ))}
              </Select>
            ) : (
              <Input
                id={`qt-formula-${inp.key}`}
                data-state-key={inp.key}
                type="number"
                min={inp.min}
                max={inp.max}
                step={inp.step ?? 'any'}
                value={rawValues[inp.key] ?? ''}
                onChange={(e) =>
                  setRawValues((prev) => ({ ...prev, [inp.key]: e.target.value }))
                }
                className="font-mono tabular-nums"
              />
            )}
          </div>
        ))}
      </div>

      {/* Results KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {evaluatedOutputs.map((out) => (
          <div
            key={out.key}
            data-share-metric="true"
            className={`p-4 rounded-xl border transition ${
              out.highlight
                ? 'bg-indigo-500/10 border-indigo-500/35'
                : 'bg-surface-subtle border-border'
            }`}
          >
            <div className="text-xs text-muted-foreground">{out.label}</div>
            <div
              className={`text-xl font-bold mt-1 font-mono tabular-nums tracking-tight ${
                out.highlight ? 'text-indigo-600 dark:text-indigo-400' : 'text-foreground'
              }`}
            >
              {out.display}
            </div>
          </div>
        ))}
      </div>

      {/* Actions & Formula Notes */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/80">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary" size="sm" onClick={handleCopySummary}>
            {copied ? (
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            {copied ? 'Summary Copied' : 'Copy Summary'}
          </Button>
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset Defaults
          </Button>
        </div>
        <Badge variant="success">CSP-Safe Local Formula Engine</Badge>
      </div>

      {spec.formulaNotes && (
        <Card className="p-4 bg-surface-subtle/60">
          <div className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
            <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{spec.formulaNotes}</span>
          </div>
        </Card>
      )}
    </div>
  );
}
