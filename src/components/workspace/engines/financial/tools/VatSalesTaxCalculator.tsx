'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #81 VAT / Sales Tax Calculator
export default function VatSalesTaxCalculator() {
  const [a, setA] = useState<number>(10000);
  const [c, setC] = useState<number>(8);
  const [mode, setMode] = useState<'add' | 'remove'>('add');

  const rate = c / 100;
  const net = mode === 'add' ? a : a / (1 + rate);
  const tax = mode === 'add' ? a * rate : a - net;
  const gross = mode === 'add' ? a + tax : a;

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          onClick={() => setMode('add')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            mode === 'add' ? 'bg-indigo-600 text-white' : 'bg-surface-hover text-muted-foreground'
          }`}
        >
          Add Tax (Exclusive)
        </button>
        <button
          onClick={() => setMode('remove')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            mode === 'remove' ? 'bg-indigo-600 text-white' : 'bg-surface-hover text-muted-foreground'
          }`}
        >
          Extract Tax (Inclusive)
        </button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Amount ($)" value={a} onChange={setA} step={0.01} />
        <Field label="VAT / GST / Tax Rate (%)" value={c} onChange={setC} step={0.1} />
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Stat label="Net Price" value={`$${net.toFixed(2)}`} />
        <Stat label="Tax Amount" value={`$${tax.toFixed(2)}`} />
        <Stat label="Gross Total" value={`$${gross.toFixed(2)}`} highlight />
      </div>
    </div>
  );
}
