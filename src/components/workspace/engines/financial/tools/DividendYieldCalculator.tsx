'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #82 Stock Dividend Yield Calculator
export default function DividendYieldCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);

  const shares = a;
  const sharePrice = b;
  const annualDivPerShare = c;
  const totalInvested = shares * sharePrice;
  const annualIncome = shares * annualDivPerShare;
  const yieldPct = sharePrice > 0 ? (annualDivPerShare / sharePrice) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Number of Shares" value={a} onChange={setA} />
        <Field label="Share Price ($)" value={b} onChange={setB} step={0.01} />
        <Field label="Annual Dividend / Share ($)" value={c} onChange={setC} step={0.01} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Dividend Yield" value={`${yieldPct.toFixed(2)}%`} highlight />
        <Stat label="Annual Passive Income" value={`$${annualIncome.toFixed(2)}`} />
        <Stat label="Position Value" value={`$${totalInvested.toLocaleString()}`} />
      </div>
    </div>
  );
}
