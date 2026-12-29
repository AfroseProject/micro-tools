'use client';

import { useState } from 'react';
import { CopyBtn, prettifyGraphql, useCopyFlag } from '../shared';

// #49 GraphQL Query Prettifier
export default function GraphqlPrettifier() {
  const [gqlInput, setGqlInput] = useState(
    'query GetProject($id: ID!) { project(id: $id) { id name status owner { name email } } }'
  );
  const { copied, copyText } = useCopyFlag();

  const formatted = prettifyGraphql(gqlInput);

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground">Raw GraphQL Query / Schema</label>
        <textarea
          rows={10}
          value={gqlInput}
          onChange={(e) => setGqlInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground">Formatted GraphQL</label>
          <CopyBtn copied={copied} onClick={() => copyText(formatted)} />
        </div>
        <textarea
          readOnly
          rows={10}
          value={formatted}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400"
        />
      </div>
    </div>
  );
}
