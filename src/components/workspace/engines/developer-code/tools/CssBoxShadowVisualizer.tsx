'use client';

import { useState } from 'react';
import { CopyBtn, RangeRow, useCopyFlag } from '../shared';

export default function CssBoxShadowVisualizer() {
  const { copied, copyText } = useCopyFlag();
  const [shX, setShX] = useState(0);
  const [shY, setShY] = useState(14);
  const [shBlur, setShBlur] = useState(32);
  const [shSpread, setShSpread] = useState(-4);
  const [shColor, setShColor] = useState('#4f46e5');
  const [shOpacity, setShOpacity] = useState(0.45);
  const [radius, setRadius] = useState(20);

  const r = parseInt(shColor.slice(1, 3), 16) || 79;
  const g = parseInt(shColor.slice(3, 5), 16) || 70;
  const b = parseInt(shColor.slice(5, 7), 16) || 229;
  const shadowVal = `${shX}px ${shY}px ${shBlur}px ${shSpread}px rgba(${r}, ${g}, ${b}, ${shOpacity})`;
  const cssSnippet = `box-shadow: ${shadowVal};\nborder-radius: ${radius}px;`;

  return (
    <div className="grid lg:grid-cols-2 gap-6 items-center">
      <div className="space-y-3 text-xs">
        <RangeRow label="Offset X" val={shX} min={-60} max={60} unit="px" onChange={setShX} />
        <RangeRow label="Offset Y" val={shY} min={-60} max={60} unit="px" onChange={setShY} />
        <RangeRow label="Blur Radius" val={shBlur} min={0} max={100} unit="px" onChange={setShBlur} />
        <RangeRow label="Spread" val={shSpread} min={-40} max={40} unit="px" onChange={setShSpread} />
        <RangeRow label="Border Radius" val={radius} min={0} max={80} unit="px" onChange={setRadius} />
        <div className="grid grid-cols-2 gap-3 pt-1">
          <div>
            <label className="block text-muted-foreground mb-1">Shadow Color</label>
            <input
              type="color"
              value={shColor}
              onChange={(e) => setShColor(e.target.value)}
              className="w-full h-9 rounded-lg bg-surface-subtle border border-border"
            />
          </div>
          <div>
            <label className="block text-muted-foreground mb-1">Opacity ({shOpacity})</label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={shOpacity}
              onChange={(e) => setShOpacity(Number(e.target.value))}
              className="w-full accent-indigo-500 mt-2"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="bg-surface-subtle border border-border rounded-2xl p-12 flex items-center justify-center">
          <div
            className="w-40 h-40 bg-surface-hover border border-border-strong flex items-center justify-center text-xs font-semibold text-foreground"
            style={{ boxShadow: shadowVal, borderRadius: `${radius}px` }}
          >
            Preview Box
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 bg-surface-subtle border border-border rounded-2xl p-4">
          <pre className="text-xs font-mono text-indigo-600 dark:text-indigo-400 whitespace-pre-wrap">{cssSnippet}</pre>
          <CopyBtn copied={copied} onClick={() => copyText(cssSnippet)} />
        </div>
      </div>
    </div>
  );
}
