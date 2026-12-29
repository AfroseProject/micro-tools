'use client';

import { useState } from 'react';
import { CopyBtn, formatCodeSimple, useCopyFlag } from '../shared';

// #41 HTML/CSS/JS Beautifier & Minifier
export default function HtmlCssJsBeautifier() {
  const [codeLang, setCodeLang] = useState<'html' | 'css' | 'js'>('js');
  const [codeInput, setCodeInput] = useState(
    'function greet(name){const msg=`Hello, ${name}!`;return msg.toUpperCase();}'
  );
  const [codeOutput, setCodeOutput] = useState('');
  const { copied, copyText } = useCopyFlag();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {(['html', 'css', 'js'] as const).map((l) => (
          <button
            key={l}
            onClick={() => setCodeLang(l)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold uppercase ${
              codeLang === l
                ? 'bg-indigo-600 text-white'
                : 'bg-surface-subtle text-muted-foreground border border-border'
            }`}
          >
            {l}
          </button>
        ))}
        <button
          onClick={() => setCodeOutput(formatCodeSimple(codeInput, codeLang, false))}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
        >
          Beautify
        </button>
        <button
          onClick={() => setCodeOutput(formatCodeSimple(codeInput, codeLang, true))}
          className="px-4 py-2 rounded-xl bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground"
        >
          Minify
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(codeOutput || codeInput)} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={10}
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
          placeholder="Paste source code..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <textarea
          readOnly
          rows={10}
          value={codeOutput}
          placeholder="Formatted / minified output..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400"
        />
      </div>
    </div>
  );
}
