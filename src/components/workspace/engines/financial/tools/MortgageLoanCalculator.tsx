'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #72 Mortgage & Loan Amortization Schedule
export default function MortgageLoanCalculator() {
  const [a, setA] = useState<number>(10000);
  const [c, setC] = useState<number>(8);
  const [d, setD] = useState<number>(10);

  const principal = a || 250000;
  const rate = (c || 6.5) / 100 / 12;
  const months = (d || 30) * 12;
  const monthly =
    rate === 0 ? principal / months : (principal * rate) / (1 - Math.pow(1 + rate, -months));
  const totalPaid = monthly * months;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Loan Amount ($)" value={a} onChange={setA} />
        <Field label="Annual Interest Rate (%)" value={c} onChange={setC} step={0.1} />
        <Field label="Loan Term (Years)" value={d} onChange={setD} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Monthly Payment" value={`$${monthly.toFixed(2)}`} highlight />
        <Stat
          label="Total Interest"
          value={`$${(totalPaid - principal).toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
        />
        <Stat
          label="Total Repayment"
          value={`$${totalPaid.toLocaleString(undefined, { maximumFractionDigits: 2 })}`}
        />
      </div>
    </div>
  );
}
