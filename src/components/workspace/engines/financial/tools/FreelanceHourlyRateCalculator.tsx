'use client';

import { useState } from 'react';
import { Field, Stat } from '../shared';

// #74 Freelance Hourly Rate Calculator
export default function FreelanceHourlyRateCalculator() {
  const [a, setA] = useState<number>(10000);
  const [b, setB] = useState<number>(500);
  const [c, setC] = useState<number>(8);
  const [d, setD] = useState<number>(10);

  const targetAnnual = a || 80000;
  const expenses = b || 12000;
  const billableHoursPerWeek = c || 25;
  const workingWeeks = d || 48;
  const hourly = (targetAnnual + expenses) / Math.max(1, billableHoursPerWeek * workingWeeks);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Field label="Target Net Income ($/yr)" value={a} onChange={setA} />
        <Field label="Annual Expenses & Taxes ($)" value={b} onChange={setB} />
        <Field label="Billable Hours / Week" value={c} onChange={setC} />
        <Field label="Working Weeks / Year" value={d} onChange={setD} />
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Stat label="Minimum Billable Hourly Rate" value={`$${hourly.toFixed(2)} / hr`} highlight />
        <Stat label="Recommended Day Rate (8h)" value={`$${(hourly * 8).toFixed(2)} / day`} />
      </div>
    </div>
  );
}
