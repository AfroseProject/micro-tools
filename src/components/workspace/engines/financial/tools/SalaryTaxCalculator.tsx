'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #78 Salary Tax Breakdown Calculator
export default function SalaryTaxCalculator() {
  const [a, setA] = useState<number>(10000);
  const [c, setC] = useState<number>(8);

  const gross = a;
  const effectiveTaxRate = Math.min(90, Math.max(0, c));
  const taxPaid = gross * (effectiveTaxRate / 100);
  const netAnnual = gross - taxPaid;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Annual Gross Salary ($)" value={a} onChange={setA} />
        <Field label="Effective Tax & Deduction Rate (%)" value={c} onChange={setC} step={0.5} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat
          label="Net Take-Home (Yearly)"
          value={`$${netAnnual.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
          highlight
        />
        <Stat
          label="Net Take-Home (Monthly)"
          value={`$${(netAnnual / 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
        />
        <Stat
          label="Total Taxes Deducted"
          value={`$${taxPaid.toLocaleString(undefined, { maximumFractionDigits: 0 })}`}
        />
      </div>
    </div>
  );
}
