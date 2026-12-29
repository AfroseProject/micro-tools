'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #77 ROI (Return on Investment) Calculator
export default function RoiCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [d, setD] = useState<number>(10);

  const profit = b - a;
  const roi = a > 0 ? (profit / a) * 100 : 0;
  const annualized = a > 0 && d > 0 ? (Math.pow(b / a, 1 / d) - 1) * 100 : 0;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Amount Invested ($)" value={a} onChange={setA} />
        <Field label="Amount Returned ($)" value={b} onChange={setB} />
        <Field label="Duration (Years)" value={d} onChange={setD} step={0.5} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Net Profit" value={`$${profit.toLocaleString()}`} />
        <Stat label="Total ROI" value={`${roi.toFixed(2)}%`} highlight />
        <Stat label="Annualized ROI (CAGR)" value={`${annualized.toFixed(2)}%`} />
      </div>
    </div>
  );
}
