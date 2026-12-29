'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #76 PayPal & Stripe Fee Calculator
export default function PaypalStripeFeeCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);

  const rate = (c || 2.9) / 100;
  const fixed = b || 0.3;
  const netReceived = Math.max(0, a - (a * rate + fixed));
  const askAmount = (a + fixed) / (1 - rate);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <Field label="Invoice Amount ($)" value={a} onChange={setA} step={0.01} />
        <Field label="Fixed Fee ($)" value={b} onChange={setB} step={0.01} />
        <Field label="Percentage Fee (%)" value={c} onChange={setC} step={0.1} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat
          label={`If you charge $${a.toFixed(2)}, you receive`}
          value={`$${netReceived.toFixed(2)}`}
        />
        <Stat
          label={`To receive $${a.toFixed(2)}, ask for`}
          value={`$${askAmount.toFixed(2)}`}
          highlight
        />
      </div>
    </div>
  );
}
