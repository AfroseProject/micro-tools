'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #79 Break-Even Point Calculator
export default function BreakEvenCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);

  const marginPerUnit = b - c;
  const units = marginPerUnit > 0 ? Math.ceil(a / marginPerUnit) : 0;

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Fixed Costs ($)" value={a} onChange={setA} />
        <Field label="Price Per Unit ($)" value={b} onChange={setB} step={0.01} />
        <Field label="Variable Cost Per Unit ($)" value={c} onChange={setC} step={0.01} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat
          label="Break-Even Units Required"
          value={marginPerUnit > 0 ? `${units.toLocaleString()} units` : 'Price must exceed cost'}
          highlight
        />
        <Stat label="Break-Even Revenue" value={`$${(units * b).toLocaleString()}`} />
      </div>
    </div>
  );
}
