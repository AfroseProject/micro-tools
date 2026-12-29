'use client';

import { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';
import { CopyBtn, downloadBlob, useCopyKey } from '../shared';

export default function CssMeshGradientGenerator() {
  const { copied, copyText } = useCopyKey();
  const [meshColors, setMeshColors] = useState(['#4f46e5', '#ec4899', '#06b6d4', '#f59e0b']);
  const [meshBg, setMeshBg] = useState('#0f172a');

  const gradientValue = [
    `radial-gradient(at 15% 20%, ${meshColors[0]} 0px, transparent 55%)`,
    `radial-gradient(at 85% 15%, ${meshColors[1]} 0px, transparent 55%)`,
    `radial-gradient(at 80% 85%, ${meshColors[2]} 0px, transparent 55%)`,
    `radial-gradient(at 15% 80%, ${meshColors[3]} 0px, transparent 55%)`,
  ].join(',\n  ');

  const cssSnippet = `background-color: ${meshBg};\nbackground-image:\n  ${gradientValue};`;

  const randomizeMesh = () => {
    const randHex = () =>
      `#${Math.floor(Math.random() * 0xffffff)
        .toString(16)
        .padStart(6, '0')}`;
    setMeshColors([randHex(), randHex(), randHex(), randHex()]);
  };

  const exportPng = () => {
    const c = document.createElement('canvas');
    c.width = 1600;
    c.height = 900;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = meshBg;
    ctx.fillRect(0, 0, c.width, c.height);
    const pts: Array<[number, number]> = [
      [240, 180],
      [1360, 135],
      [1280, 765],
      [240, 720],
    ];
    pts.forEach(([x, y], i) => {
      const g = ctx.createRadialGradient(x, y, 10, x, y, 780);
      g.addColorStop(0, meshColors[i]);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, c.width, c.height);
    });
    c.toBlob((b) => b && downloadBlob(b, 'mesh-gradient-1600x900.png'), 'image/png');
  };

  return (
    <div className="space-y-5">
      <div
        className="h-56 rounded-2xl border border-border shadow-inner"
        style={{
          backgroundColor: meshBg,
          backgroundImage: gradientValue.replace(/\n\s+/g, ' '),
        }}
      />

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <label className="flex items-center gap-1.5 text-muted-foreground">
          Base
          <input
            type="color"
            value={meshBg}
            onChange={(e) => setMeshBg(e.target.value)}
            className="h-8 w-10 rounded bg-surface-subtle border border-border"
          />
        </label>
        {meshColors.map((col, idx) => (
          <label key={idx} className="flex items-center gap-1.5 text-muted-foreground">
            C{idx + 1}
            <input
              type="color"
              value={col}
              onChange={(e) =>
                setMeshColors(meshColors.map((c, i) => (i === idx ? e.target.value : c)))
              }
              className="h-8 w-10 rounded bg-surface-subtle border border-border"
            />
          </label>
        ))}
        <button
          onClick={randomizeMesh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-semibold text-white"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Randomize
        </button>
        <button
          onClick={exportPng}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-semibold text-white"
        >
          <Download className="w-3.5 h-3.5" /> Download HD PNG
        </button>
      </div>

      <div className="bg-surface-subtle border border-border rounded-2xl p-4 flex items-start justify-between gap-3">
        <pre className="text-xs font-mono text-indigo-600 dark:text-indigo-400 overflow-x-auto">{cssSnippet}</pre>
        <CopyBtn copied={copied === 'mesh'} onClick={() => copyText(cssSnippet, 'mesh')} />
      </div>
    </div>
  );
}
