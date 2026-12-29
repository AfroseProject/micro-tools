'use client';

import { useState } from 'react';
import { CopyBtn, formatSqlQuery, useCopyFlag } from '../shared';

// #42 SQL Query Formatter
export default function SqlQueryFormatter() {
  const [sqlInput, setSqlInput] = useState(
    'select u.id, u.email, count(o.id) as total_orders from users u inner join orders o on u.id = o.user_id where u.active = 1 and o.amount > 50 group by u.id, u.email order by total_orders desc limit 20;'
  );
  const { copied, copyText } = useCopyFlag();

  const formatted = formatSqlQuery(sqlInput);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground">Raw SQL Query</label>
        <textarea
          rows={10}
          value={sqlInput}
          onChange={(e) => setSqlInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground">Formatted SQL</label>
          <CopyBtn copied={copied} onClick={() => copyText(formatted)} />
        </div>
        <textarea
          readOnly
          rows={10}
          value={formatted}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-indigo-600 dark:text-indigo-400"
        />
      </div>
    </div>
  );
}
