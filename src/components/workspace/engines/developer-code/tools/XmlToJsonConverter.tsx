'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag, xmlNodeToJson } from '../shared';

export default function XmlToJsonConverter() {
  const { copied, copyText } = useCopyFlag();
  const [xmlInput, setXmlInput] = useState(
    '<project id="100"><name>QuickTools</name><tool>JSON</tool><tool>PDF</tool></project>'
  );

  let jsonResult = '';
  let xmlErr: string | null = null;
  if (typeof window !== 'undefined' && xmlInput.trim()) {
    try {
      const doc = new DOMParser().parseFromString(xmlInput, 'application/xml');
      const parseErr = doc.querySelector('parsererror');
      if (parseErr) {
        xmlErr = 'Invalid XML syntax. Check for unclosed tags or mismatched elements.';
      } else {
        jsonResult = JSON.stringify({ [doc.documentElement.nodeName]: xmlNodeToJson(doc.documentElement) }, null, 2);
      }
    } catch {
      xmlErr = 'Unable to parse XML input.';
    }
  }

  return (
    <div className="grid md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <label className="text-xs text-muted-foreground">XML Input</label>
        <textarea
          rows={10}
          value={xmlInput}
          onChange={(e) => setXmlInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground">JSON Output</label>
          <CopyBtn copied={copied} onClick={() => copyText(jsonResult)} />
        </div>
        {xmlErr ? (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-4 rounded-2xl">
            {xmlErr}
          </div>
        ) : (
          <textarea
            readOnly
            rows={10}
            value={jsonResult}
            className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400"
          />
        )}
      </div>
    </div>
  );
}
