'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { CopyBtn, downloadBlob, useCopyKey } from '../shared';

export default function SvgOptimizerCleaner() {
  const { copied, copyText } = useCopyKey();
  const [svgInput, setSvgInput] = useState(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">\n  <!-- Sample Icon -->\n  <metadata>Editor Info</metadata>\n  <rect x="10" y="10" width="100" height="100" rx="20" fill="#4f46e5" />\n  <circle cx="60" cy="60" r="28" fill="#ffffff" />\n</svg>`
  );
  const [svgOutput, setSvgOutput] = useState('');

  const optimizeSvg = () => {
    const cleaned = svgInput
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<\?xml[\s\S]*?\?>/gi, '')
      .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
      .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
      .replace(/<title[\s\S]*?<\/title>/gi, '')
      .replace(/<desc[\s\S]*?<\/desc>/gi, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();
    setSvgOutput(cleaned);
  };

  const origBytes = new Blob([svgInput]).size;
  const optBytes = new Blob([svgOutput]).size;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <button
          onClick={optimizeSvg}
          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
        >
          Optimize &amp; Minify SVG
        </button>
        {svgOutput && (
          <>
            <CopyBtn copied={copied === 'svg'} onClick={() => copyText(svgOutput, 'svg')} />
            <button
              onClick={() =>
                downloadBlob(new Blob([svgOutput], { type: 'image/svg+xml' }), 'optimized.svg')
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
            >
              <Download className="w-3.5 h-3.5" /> Download SVG
            </button>
            <span className="text-xs font-mono text-emerald-400">
              {origBytes} B → {optBytes} B ({Math.max(0, Math.round((1 - optBytes / origBytes) * 100))}% saved)
            </span>
          </>
        )}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <textarea
          rows={10}
          value={svgInput}
          onChange={(e) => setSvgInput(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
        <textarea
          readOnly
          rows={10}
          value={svgOutput}
          placeholder="Optimized SVG markup..."
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400"
        />
      </div>
    </div>
  );
}
