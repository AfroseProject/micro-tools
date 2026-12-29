'use client';

import { useState } from 'react';
import * as yaml from 'js-yaml';
import { CopyBtn, useCopyFlag } from '../shared';

export default function YamlJsonConverter() {
  const { copied, copyText } = useCopyFlag();
  const [yamlMode, setYamlMode] = useState<'yaml-to-json' | 'json-to-yaml'>('yaml-to-json');
  const [yamlInput, setYamlInput] = useState(
    'name: QuickTools\nversion: 1.0\nclientOnly: true\nfeatures:\n  - fast\n  - private\n'
  );
  const [yamlOutput, setYamlOutput] = useState('');
  const [yamlErr, setYamlErr] = useState<string | null>(null);

  const runYaml = () => {
    setYamlErr(null);
    try {
      if (yamlMode === 'yaml-to-json') {
        const obj = yaml.load(yamlInput);
        setYamlOutput(JSON.stringify(obj, null, 2));
      } else {
        const obj = JSON.parse(yamlInput);
        setYamlOutput(yaml.dump(obj, { indent: 2 }));
      }
    } catch (err) {
      setYamlErr(err instanceof Error ? err.message : 'Conversion failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setYamlMode('yaml-to-json')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
            yamlMode === 'yaml-to-json'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          YAML → JSON
        </button>
        <button
          onClick={() => setYamlMode('json-to-yaml')}
          className={`px-3.5 py-2 rounded-xl text-xs font-semibold ${
            yamlMode === 'json-to-yaml'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          JSON → YAML
        </button>
        <button
          onClick={runYaml}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
        >
          Convert
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(yamlOutput)} />
      </div>
      {yamlErr && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {yamlErr}
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={10}
          value={yamlInput}
          onChange={(e) => setYamlInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <textarea
          readOnly
          rows={10}
          value={yamlOutput}
          placeholder="Converted output..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-indigo-600 dark:text-indigo-400"
        />
      </div>
    </div>
  );
}
