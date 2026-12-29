'use client';

import { useState, useEffect } from 'react';
import { Keyboard } from 'lucide-react';
import { StatCard } from '../shared';

// #51 JavaScript Event Keycode Finder
export default function JsKeycodeFinder() {
  const [keyInfo, setKeyInfo] = useState<{
    key: string;
    code: string;
    keyCode: number;
    location: number;
    ctrl: boolean;
    shift: boolean;
    alt: boolean;
    meta: boolean;
  } | null>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      e.preventDefault();
      setKeyInfo({
        key: e.key === ' ' ? 'Space' : e.key,
        code: e.code,
        keyCode: e.keyCode,
        location: e.location,
        ctrl: e.ctrlKey,
        shift: e.shiftKey,
        alt: e.altKey,
        meta: e.metaKey,
      });
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div className="space-y-6 text-center">
      <div className="bg-surface-subtle border-2 border-dashed border-border rounded-3xl p-10 space-y-3">
        <Keyboard className="w-8 h-8 text-indigo-400 mx-auto" />
        <div className="text-4xl font-black font-mono text-foreground">
          {keyInfo ? keyInfo.key : 'Press Any Key'}
        </div>
        <p className="text-xs text-muted-foreground">
          Press any key on your keyboard to inspect KeyboardEvent values live.
        </p>
      </div>

      {keyInfo && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
          <StatCard label="event.key" value={keyInfo.key} />
          <StatCard label="event.code" value={keyInfo.code} />
          <StatCard label="event.keyCode" value={String(keyInfo.keyCode)} />
          <StatCard
            label="Modifiers"
            value={
              [
                keyInfo.ctrl && 'Ctrl',
                keyInfo.shift && 'Shift',
                keyInfo.alt && 'Alt',
                keyInfo.meta && 'Meta',
              ]
                .filter(Boolean)
                .join(' + ') || 'None'
            }
          />
        </div>
      )}
    </div>
  );
}
