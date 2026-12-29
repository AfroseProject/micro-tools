'use client';

import { useState } from 'react';
import { CopyBtn, useCopyFlag } from '../shared';

// #50 CSS Flexbox & Grid Visual Playground
export default function CssFlexboxGridPlayground() {
  const [layoutMode, setLayoutMode] = useState<'flex' | 'grid'>('flex');
  const [flexDir, setFlexDir] = useState<'row' | 'column'>('row');
  const [justify, setJustify] = useState('space-between');
  const [align, setAlign] = useState('center');
  const [gap, setGap] = useState(12);
  const [gridCols, setGridCols] = useState(3);
  const { copied, copyText } = useCopyFlag();

  const cssCode =
    layoutMode === 'flex'
      ? `.container {\n  display: flex;\n  flex-direction: ${flexDir};\n  justify-content: ${justify};\n  align-items: ${align};\n  gap: ${gap}px;\n}`
      : `.container {\n  display: grid;\n  grid-template-columns: repeat(${gridCols}, minmax(0, 1fr));\n  gap: ${gap}px;\n}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-3 items-center">
        <button
          onClick={() => setLayoutMode('flex')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            layoutMode === 'flex'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Flexbox
        </button>
        <button
          onClick={() => setLayoutMode('grid')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            layoutMode === 'grid'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          CSS Grid
        </button>
        {layoutMode === 'flex' ? (
          <>
            <select
              value={flexDir}
              onChange={(e) => setFlexDir(e.target.value as 'row' | 'column')}
              className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs text-foreground"
            >
              <option value="row">row</option>
              <option value="column">column</option>
            </select>
            <select
              value={justify}
              onChange={(e) => setJustify(e.target.value)}
              className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs text-foreground"
            >
              <option value="flex-start">justify: flex-start</option>
              <option value="center">justify: center</option>
              <option value="space-between">justify: space-between</option>
              <option value="space-around">justify: space-around</option>
            </select>
            <select
              value={align}
              onChange={(e) => setAlign(e.target.value)}
              className="bg-surface-subtle border border-border rounded-xl px-3 py-2 text-xs text-foreground"
            >
              <option value="stretch">align: stretch</option>
              <option value="flex-start">align: flex-start</option>
              <option value="center">align: center</option>
              <option value="flex-end">align: flex-end</option>
            </select>
          </>
        ) : (
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            Columns: {gridCols}
            <input
              type="range"
              min={1}
              max={6}
              value={gridCols}
              onChange={(e) => setGridCols(Number(e.target.value))}
              className="accent-indigo-500"
            />
          </label>
        )}
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          Gap: {gap}px
          <input
            type="range"
            min={0}
            max={32}
            value={gap}
            onChange={(e) => setGap(Number(e.target.value))}
            className="accent-indigo-500"
          />
        </label>
      </div>

      <div
        className="bg-surface-subtle border border-border rounded-2xl p-6 min-h-[180px]"
        style={
          layoutMode === 'flex'
            ? {
                display: 'flex',
                flexDirection: flexDir,
                justifyContent: justify,
                alignItems: align,
                gap: `${gap}px`,
              }
            : {
                display: 'grid',
                gridTemplateColumns: `repeat(${gridCols}, minmax(0, 1fr))`,
                gap: `${gap}px`,
              }
        }
      >
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <div
            key={n}
            className="bg-indigo-600/30 border border-indigo-400/50 rounded-xl px-4 py-3 text-center text-xs font-bold text-indigo-200"
          >
            Item {n}
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="flex justify-end">
          <CopyBtn copied={copied} onClick={() => copyText(cssCode)} />
        </div>
        <pre className="bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-emerald-600 dark:text-emerald-400">
          {cssCode}
        </pre>
      </div>
    </div>
  );
}
