'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Terminal, Search, Bot } from 'lucide-react';
import CommandPalette from '@/components/CommandPalette';
import AgenticChat from '@/components/AgenticChat';
import NetworkStatusPill from '@/components/NetworkStatusPill';

export default function Navbar() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <>
      <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-white font-extrabold tracking-tight text-lg shrink-0"
          >
            <div className="bg-indigo-600 p-1.5 rounded-lg">
              <Terminal className="w-4 h-4 text-white" />
            </div>
            <span>QuickTools</span>
          </Link>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden sm:flex items-center justify-between gap-3 w-full max-w-xs bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-400 transition"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="w-3.5 h-3.5 text-slate-500" />
              Quick jump to any tool...
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-400">
              Ctrl K
            </kbd>
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="sm:hidden p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300"
              aria-label="Open tool search"
            >
              <Search className="w-4 h-4" />
            </button>

              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-indigo-300 hover:text-white text-xs font-semibold transition">
                <Bot className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Workflow Finder</span>
              </button>

            <Link
              href="/#tools"
              className="hidden lg:inline text-xs font-medium text-slate-400 hover:text-white transition"
            >
              Browse All
            </Link>

            <NetworkStatusPill />
          </div>
        </div>
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <AgenticChat open={chatOpen} onOpenChange={setChatOpen} />
    </>
  );
}