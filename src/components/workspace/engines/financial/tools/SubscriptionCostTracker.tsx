'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Stat } from '../shared';

interface SubscriptionItem {
  id: string;
  name: string;
  cost: number;
  cycle: 'monthly' | 'yearly';
}

// #84 Subscription Cost Tracker
export default function SubscriptionCostTracker() {
  const [subs, setSubs] = useState<SubscriptionItem[]>([]);
  const [subName, setSubName] = useState('');
  const [subCost, setSubCost] = useState('');
  const [subCycle, setSubCycle] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    const saved = localStorage.getItem('qt_subscriptions');
    if (saved) setSubs(JSON.parse(saved));
  }, []);

  const saveSubs = (next: SubscriptionItem[]) => {
    setSubs(next);
    localStorage.setItem('qt_subscriptions', JSON.stringify(next));
  };

  const monthlyTotal = subs.reduce(
    (acc, s) => acc + (s.cycle === 'monthly' ? s.cost : s.cost / 12),
    0
  );

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-4 gap-3">
        <input
          value={subName}
          onChange={(e) => setSubName(e.target.value)}
          placeholder="Service (e.g., AWS, Figma)"
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2.5 text-sm text-foreground"
        />
        <input
          type="number"
          value={subCost}
          onChange={(e) => setSubCost(e.target.value)}
          placeholder="Cost ($)"
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2.5 text-sm text-foreground"
        />
        <select
          value={subCycle}
          onChange={(e) => setSubCycle(e.target.value as 'monthly' | 'yearly')}
          className="bg-surface-subtle border border-border rounded-xl px-3 py-2.5 text-sm text-foreground"
        >
          <option value="monthly">Monthly</option>
          <option value="yearly">Yearly</option>
        </select>
        <button
          onClick={() => {
            const costNum = parseFloat(subCost);
            if (!subName.trim() || isNaN(costNum)) return;
            saveSubs([
              ...subs,
              { id: crypto.randomUUID(), name: subName.trim(), cost: costNum, cycle: subCycle },
            ]);
            setSubName('');
            setSubCost('');
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 py-2.5"
        >
          <Plus className="w-4 h-4" /> Add Subscription
        </button>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <Stat label="Normalized Monthly Spend" value={`$${monthlyTotal.toFixed(2)} / mo`} highlight />
        <Stat label="Projected Annual Spend" value={`$${(monthlyTotal * 12).toFixed(2)} / yr`} />
      </div>

      <div className="space-y-2">
        {subs.map((s) => (
          <div
            key={s.id}
            className="flex items-center justify-between bg-surface-subtle border border-border px-4 py-3 rounded-xl text-sm"
          >
            <div>
              <span className="font-semibold text-foreground">{s.name}</span>
              <span className="text-xs text-muted-foreground ml-2">({s.cycle})</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="font-mono text-emerald-400">${s.cost.toFixed(2)}</span>
              <button
                onClick={() => saveSubs(subs.filter((x) => x.id !== s.id))}
                className="text-muted-foreground hover:text-rose-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
