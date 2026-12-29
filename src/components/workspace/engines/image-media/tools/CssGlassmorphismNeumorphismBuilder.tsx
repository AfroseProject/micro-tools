'use client';

import { useState } from 'react';
import { CopyBtn, Slider, useCopyKey } from '../shared';

export default function CssGlassmorphismNeumorphismBuilder() {
  const { copied, copyText } = useCopyKey();
  const [styleMode, setStyleMode] = useState<'glass' | 'neuro'>('glass');
  const [glassBlur, setGlassBlur] = useState(14);
  const [glassAlpha, setGlassAlpha] = useState(0.18);
  const [glassRadius, setGlassRadius] = useState(20);
  const [neuroDist, setNeuroDist] = useState(12);
  const [neuroBlur, setNeuroBlur] = useState(24);
  const [neuroBase, setNeuroBase] = useState('#1e293b');

  const cssCode =
    styleMode === 'glass'
      ? `background: rgba(255, 255, 255, ${glassAlpha});\nbackdrop-filter: blur(${glassBlur}px);\n-webkit-backdrop-filter: blur(${glassBlur}px);\nborder-radius: ${glassRadius}px;\nborder: 1px solid rgba(255, 255, 255, 0.22);`
      : `background: ${neuroBase};\nborder-radius: ${glassRadius}px;\nbox-shadow: ${neuroDist}px ${neuroDist}px ${neuroBlur}px rgba(0,0,0,0.45), -${neuroDist}px -${neuroDist}px ${neuroBlur}px rgba(255,255,255,0.06);`;

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          onClick={() => setStyleMode('glass')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            styleMode === 'glass'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Glassmorphism
        </button>
        <button
          onClick={() => setStyleMode('neuro')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            styleMode === 'neuro'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Neumorphism
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6 items-center">
        <div className="space-y-3 text-xs">
          {styleMode === 'glass' ? (
            <>
              <Slider label={`Blur (${glassBlur}px)`} val={glassBlur} min={0} max={32} onChange={setGlassBlur} />
              <Slider
                label={`Opacity (${Math.round(glassAlpha * 100)}%)`}
                val={glassAlpha}
                min={0.05}
                max={0.6}
                step={0.01}
                onChange={setGlassAlpha}
              />
            </>
          ) : (
            <>
              <Slider label={`Distance (${neuroDist}px)`} val={neuroDist} min={4} max={30} onChange={setNeuroDist} />
              <Slider label={`Shadow Blur (${neuroBlur}px)`} val={neuroBlur} min={8} max={60} onChange={setNeuroBlur} />
              <div>
                <label className="block text-muted-foreground mb-1">Surface Color</label>
                <input
                  type="color"
                  value={neuroBase}
                  onChange={(e) => setNeuroBase(e.target.value)}
                  className="h-9 w-24 rounded-lg bg-surface-subtle border border-border"
                />
              </div>
            </>
          )}
          <Slider
            label={`Border Radius (${glassRadius}px)`}
            val={glassRadius}
            min={0}
            max={48}
            onChange={setGlassRadius}
          />
        </div>

        <div
          className="rounded-2xl p-10 flex items-center justify-center min-h-[220px]"
          style={
            styleMode === 'glass'
              ? {
                  background:
                    'radial-gradient(circle at 20% 20%, #6366f1, #0f172a 60%, #ec4899)',
                }
              : { background: neuroBase }
          }
        >
          <div
            className="w-56 h-36 flex items-center justify-center text-sm font-bold text-white"
            style={
              styleMode === 'glass'
                ? {
                    background: `rgba(255,255,255,${glassAlpha})`,
                    backdropFilter: `blur(${glassBlur}px)`,
                    borderRadius: `${glassRadius}px`,
                    border: '1px solid rgba(255,255,255,0.22)',
                  }
                : {
                    background: neuroBase,
                    borderRadius: `${glassRadius}px`,
                    boxShadow: `${neuroDist}px ${neuroDist}px ${neuroBlur}px rgba(0,0,0,0.45), -${neuroDist}px -${neuroDist}px ${neuroBlur}px rgba(255,255,255,0.06)`,
                  }
            }
          >
            Live CSS Card
          </div>
        </div>
      </div>

      <div className="bg-surface-subtle border border-border rounded-2xl p-4 flex items-start justify-between gap-3">
        <pre className="text-xs font-mono text-indigo-600 dark:text-indigo-400 overflow-x-auto">{cssCode}</pre>
        <CopyBtn copied={copied === 'css'} onClick={() => copyText(cssCode, 'css')} />
      </div>
    </div>
  );
}
