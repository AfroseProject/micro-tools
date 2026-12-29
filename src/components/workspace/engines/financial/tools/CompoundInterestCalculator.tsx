'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #71 Compound Interest & Wealth Calculator
export default function CompoundInterestCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);
  const [d, setD] = useState<number>(10);

  const r = c / 100 / 12;
  const n = d * 12;
  const futureVal =
    r === 0 ? a + b * n : a * Math.pow(1 + r, n) + b * ((Math.pow(1 + r, n) - 1) / r);
  const totalContrib = a + b * n;
  const interest = futureVal - totalContrib;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Field label="Initial Principal ($)" value={a} onChange={setA} />
        <Field label="Monthly Contribution ($)" value={b} onChange={setB} />
        <Field label="Annual Return (%)" value={c} onChange={setC} step={0.1} />
        <Field label="Years" value={d} onChange={setD} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat
          label="Future Balance"
          value={`$${futureVal.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
          highlight
        />
        <Stat
          label="Total Principal Invested"
          value={`$${totalContrib.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
        />
        <Stat
          label="Total Interest Earned"
          value={`$${interest.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
        />
      </div>
    </div>
  );
}
