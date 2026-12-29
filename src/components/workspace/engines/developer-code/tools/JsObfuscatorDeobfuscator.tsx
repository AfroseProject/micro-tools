'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

export default function JsObfuscatorDeobfuscator() {
  const { copied, copyText } = useCopyFlag();
  const [jsCode, setJsCode] = useState('function add(a, b) {\n  return a + b;\n}\nconsole.log(add(2, 3));');
  const [jsOut, setJsOut] = useState('');

  const obfuscate = () => {
    const hexEscaped = Array.from(new TextEncoder().encode(jsCode))
      .map((b) => `\\x${b.toString(16).padStart(2, '0')}`)
      .join('');
    setJsOut(`(function(){const _0x="${hexEscaped}";(0,eval)(_0x);})();`);
  };

  const unpack = () => {
    const match = jsCode.match(/"((?:\\x[0-9a-fA-F]{2})+)"/);
    if (match) {
      const bytes = (match[1].match(/[0-9a-fA-F]{2}/g) || []).map((h) => parseInt(h, 16));
      setJsOut(new TextDecoder().decode(new Uint8Array(bytes)));
    } else {
      setJsOut(
        jsCode
          .replace(/;/g, ';\n')
          .replace(/\{/g, ' {\n  ')
          .replace(/\}/g, '\n}\n')
          .trim()
      );
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={obfuscate}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
        >
          Obfuscate JS
        </button>
        <button
          onClick={unpack}
          className="px-4 py-2 rounded-xl bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground"
        >
          Unpack / Pretty-Print
        </button>
        <CopyBtn copied={copied} onClick={() => copyText(jsOut)} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={9}
          value={jsCode}
          onChange={(e) => setJsCode(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <textarea
          readOnly
          rows={9}
          value={jsOut}
          placeholder="Output..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-amber-600 dark:text-amber-400"
        />
      </div>
    </div>
  );
}
