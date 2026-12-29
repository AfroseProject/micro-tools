'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #83 Inflation Impact Calculator
export default function InflationImpactCalculator() {
  const [a, setA] = useState<number>(10000);
  const [c, setC] = useState<number>(8);
  const [d, setD] = useState<number>(10);

  const rate = c / 100;
  const purchasingPower = a / Math.pow(1 + rate, d);
  const futureEquivalent = a * Math.pow(1 + rate, d);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Current Amount ($)" value={a} onChange={setA} />
        <Field label="Annual Inflation Rate (%)" value={c} onChange={setC} step={0.1} />
        <Field label="Years Ahead" value={d} onChange={setD} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat
          label={`Purchasing Power in ${d} Years`}
          value={`$${purchasingPower.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
          highlight
        />
        <Stat
          label={`Cost of Today's $${a.toLocaleString()} Basket`}
          value={`$${futureEquivalent.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
        />
      </div>
    </div>
  );
}
