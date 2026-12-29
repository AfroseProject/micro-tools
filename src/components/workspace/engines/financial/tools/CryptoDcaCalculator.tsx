'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #75 Crypto Profit & Loss / DCA Calculator
export default function CryptoDcaCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);

  const invested = a;
  const avgBuy = Math.max(0.000001, b);
  const currentPrice = c;
  const coins = invested / avgBuy;
  const currentVal = coins * currentPrice;
  const pnl = currentVal - invested;
  const pct = invested > 0 ? (pnl / invested) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Total Invested ($)" value={a} onChange={setA} />
        <Field label="Average Entry Price ($)" value={b} onChange={setB} step={0.01} />
        <Field label="Current / Target Price ($)" value={c} onChange={setC} step={0.01} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Total Units Held" value={coins.toFixed(6)} />
        <Stat label="Portfolio Value" value={`$${currentVal.toFixed(2)}`} />
        <Stat
          label="Net Profit / Loss"
          value={`${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pct.toFixed(2)}%)`}
          highlight
        />
      </div>
    </div>
  );
}
