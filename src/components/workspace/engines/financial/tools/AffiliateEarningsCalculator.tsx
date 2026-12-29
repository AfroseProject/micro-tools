'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #80 Affiliate Earnings & Conversion Rate
export default function AffiliateEarningsCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);

  const clicks = a;
  const convRate = c / 100;
  const commission = b;
  const sales = clicks * convRate;
  const earnings = sales * commission;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Monthly Visitors / Clicks" value={a} onChange={setA} />
        <Field label="Commission Per Sale ($)" value={b} onChange={setB} step={0.5} />
        <Field label="Conversion Rate (%)" value={c} onChange={setC} step={0.1} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat label="Estimated Conversions" value={`${sales.toFixed(1)} sales/mo`} />
        <Stat
          label="Projected Monthly Earnings"
          value={`$${earnings.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
          highlight
        />
      </div>
    </div>
  );
}
