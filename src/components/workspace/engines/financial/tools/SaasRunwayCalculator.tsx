'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #73 SaaS Runway & Burn Rate Calculator
export default function SaasRunwayCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);

  const netBurn = Math.max(0, b - c);
  const runway = netBurn === 0 ? Infinity : a / netBurn;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Cash in Bank ($)" value={a} onChange={setA} />
        <Field label="Monthly Gross Expenses ($)" value={b} onChange={setB} />
        <Field label="Monthly Revenue / MRR ($)" value={c} onChange={setC} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat label="Net Monthly Burn" value={`$${netBurn.toLocaleString()}/mo`} />
        <Stat
          label="Estimated Runway"
          value={runway === Infinity ? 'Profitable (∞)' : `${runway.toFixed(1)} Months`}
          highlight
        />
      </div>
    </div>
  );
}
