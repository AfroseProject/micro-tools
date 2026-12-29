'use client';

import { useState } from 'react';
import Papa from 'papaparse';
import { CopyBtn, useCopyFlag } from '../shared';

// #45 JSON to CSV / CSV to JSON Converter
export default function JsonCsvConverter() {
  const [csvMode, setCsvMode] = useState<'json-to-csv' | 'csv-to-json'>('json-to-csv');
  const [csvInput, setCsvInput] = useState(
    '[{"name":"Alice","role":"Frontend","country":"IN"},{"name":"Bob","role":"Backend","country":"UK"}]'
  );
  const [csvOutput, setCsvOutput] = useState('');
  const [csvError, setCsvError] = useState<string | null>(null);
  const { copied, copyText } = useCopyFlag();

  const convert = () => {
    setCsvError(null);
    try {
      if (csvMode === 'json-to-csv') {
        const parsed = JSON.parse(csvInput);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        setCsvOutput(Papa.unparse(arr));
      } else {
        const res = Papa.parse(csvInput.trim(), { header: true, skipEmptyLines: true });
        setCsvOutput(JSON.stringify(res.data, null, 2));
      }
    } catch (err) {
      setCsvError(err instanceof Error ? err.message : 'Conversion error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCsvMode('json-to-csv')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
            csvMode === 'json-to-csv'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          JSON → CSV
        </button>
        <button
          onClick={() => setCsvMode('csv-to-json')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
            csvMode === 'csv-to-json'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          CSV → JSON
        </button>
        <button
          onClick={convert}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
        >
          Convert
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(csvOutput)} />
      </div>

      {csvError && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {csvError}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={10}
          value={csvInput}
          onChange={(e) => setCsvInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <textarea
          readOnly
          rows={10}
          value={csvOutput}
          placeholder="Converted output..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-indigo-600 dark:text-indigo-400"
        />
      </div>
    </div>
  );
}
