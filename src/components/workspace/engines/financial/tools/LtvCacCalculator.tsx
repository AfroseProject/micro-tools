'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #85 Unit Economics & LTV/CAC Calculator
export default function LtvCacCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);
  const [d, setD] = useState<number>(10);

  const arpu = a || 49;
  const grossMargin = (c || 80) / 100;
  const monthlyChurn = Math.max(0.1, d || 4) / 100;
  const cac = b || 150;
  const ltv = (arpu * grossMargin) / monthlyChurn;
  const ratio = cac > 0 ? ltv / cac : 0;
  const paybackMonths = arpu * grossMargin > 0 ? cac / (arpu * grossMargin) : 0;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Field label="Monthly ARPU ($)" value={a} onChange={setA} />
        <Field label="Customer Acquisition Cost ($)" value={b} onChange={setB} />
        <Field label="Gross Margin (%)" value={c} onChange={setC} />
        <Field label="Monthly Churn (%)" value={d} onChange={setD} step={0.1} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Customer LTV" value={`$${ltv.toFixed(2)}`} />
        <Stat label="LTV : CAC Ratio" value={`${ratio.toFixed(2)}x`} highlight />
        <Stat label="CAC Payback Period" value={`${paybackMonths.toFixed(1)} months`} />
      </div>
    </div>
  );
}
