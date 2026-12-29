'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import {
  Terminal,
  Search,
  Bot,
  Building2,
  ChevronDown,
  Sun,
  Moon,
  FileText,
  Image as ImageIcon,
  Code2,
  Lock,
  Calculator,
  Type,
  ArrowRight,
} from 'lucide-react';
import CommandPalette from '@/components/discovery/CommandPalette';
import WorkflowFinder from '@/components/discovery/WorkflowFinder';
import { VerticalIcon } from '@/components/discovery/VerticalIcon';
import NetworkStatusPill from '@/components/layout/NetworkStatusPill';
import { TOOLS, type ToolCategory } from '@/config/tools';
import { CATEGORY_THEMES, getCategoryIcon } from '@/config/category-theme';
import { VERTICALS } from '@/config/verticals';

const MENU_ICON_CLASSES: Record<ToolCategory, { iconBox: string; iconColor: string }> = {
  'PDF & Document Processing': {
    iconBox: 'bg-rose-100 border-rose-200 dark:bg-rose-500/15 dark:border-rose-500/30',
    iconColor: 'text-rose-600 dark:text-rose-400',
  },
  'Image, Media & Graphics': {
    iconBox: 'bg-amber-100 border-amber-200 dark:bg-amber-500/15 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
  },
  'Developer, API & Code': {
    iconBox: 'bg-indigo-100 border-indigo-200 dark:bg-indigo-500/15 dark:border-indigo-500/30',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
  },
  'Cryptography & Security': {
    iconBox: 'bg-emerald-100 border-emerald-200 dark:bg-emerald-500/15 dark:border-emerald-500/30',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
  },
  'Financial & Calculators': {
    iconBox: 'bg-violet-100 border-violet-200 dark:bg-violet-500/15 dark:border-violet-500/30',
    iconColor: 'text-violet-600 dark:text-violet-400',
  },
  'Text, Writing & SEO': {
    iconBox: 'bg-sky-100 border-sky-200 dark:bg-sky-500/15 dark:border-sky-500/30',
    iconColor: 'text-sky-600 dark:text-sky-400',
  },
};

function MenuIcon({ category, className }: { category: ToolCategory; className: string }) {
  const iconName = getCategoryIcon(category);
  const iconMap = {
    FileText: FileText,
    Image: ImageIcon,
    Code2: Code2,
    Lock: Lock,
    Calculator: Calculator,
    Type: Type,
  };
  const Icon = iconMap[iconName as keyof typeof iconMap] || FileText;
  return <Icon className={className} />;
}

export default function Navbar() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
  }, []);

  useEffect(() => {
    if (!toolsMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setToolsMenuOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setToolsMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, [toolsMenuOpen]);

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    try {
      localStorage.setItem('qt-theme', nextDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors in private browsing
    }
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-surface/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 shrink-0">
            <Link
              href="/"
              className="flex items-center gap-2.5 text-foreground font-bold tracking-tight text-sm sm:text-base shrink-0 group"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 shadow-sm shadow-indigo-600/25 group-hover:bg-indigo-500 transition">
                <Terminal className="w-3.5 h-3.5 text-white" />
              </div>
              <span>QuickTools</span>
              <span className="hidden md:inline-flex items-center rounded-md border border-border bg-surface-subtle px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
                Vault
              </span>
            </Link>

            {/* Compact Tools Mega-Menu */}
            <div className="relative hidden md:block" ref={menuRef}>
              <button
                type="button"
                onClick={() => setToolsMenuOpen((o) => !o)}
                aria-expanded={toolsMenuOpen}
                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-surface-subtle transition cursor-pointer"
              >
                <span>Tools</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${toolsMenuOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {toolsMenuOpen && (
                <div className="absolute left-0 mt-2 w-[620px] rounded-2xl border border-border bg-surface shadow-xl shadow-slate-900/10 dark:shadow-black/60 p-4 z-50">
                  <div className="grid grid-cols-3 gap-3">
                    {Object.entries(CATEGORY_THEMES).map(([categoryKey, theme]) => {
                      const category = categoryKey as ToolCategory;
                      const count = TOOLS.filter((t) => t.category === category).length;
                      const featured = theme.featuredSlug
                        ? [{ slug: theme.featuredSlug, label: theme.featuredLabel }]
                        : [];
                      return (
                        <div
                          key={category}
                          className="rounded-xl p-2.5 hover:bg-surface-subtle/50 dark:hover:bg-surface-hover/50 transition space-y-2"
                        >
                          <Link
                            href={`/?category=${encodeURIComponent(category)}#tools`}
                            onClick={() => setToolsMenuOpen(false)}
                            className="flex items-center gap-2 group"
                          >
                            <span
                              className={`flex h-7 w-7 items-center justify-center rounded-lg border shrink-0 ${MENU_ICON_CLASSES[category].iconBox}`}
                            >
                              <MenuIcon
                                category={category}
                                className={`w-3.5 h-3.5 ${MENU_ICON_CLASSES[category].iconColor}`}
                              />
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-foreground group-hover:text-indigo-600 dark:group-hover:text-indigo-400 truncate">
                                {theme.shortLabel}
                              </div>
                              <div className="text-[10px] font-mono text-muted-foreground">
                                {count} tools
                              </div>
                            </div>
                          </Link>
                          <ul className="space-y-1 pl-1">
                            {featured.map((f) => (
                              <li key={f.slug}>
                                <Link
                                  href={`/tools/${f.slug}`}
                                  onClick={() => setToolsMenuOpen(false)}
                                  className="block text-[11px] text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-300 truncate py-0.5 transition"
                                >
                                  {f.label}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                  <div className="mt-3 pt-3 border-t border-border/80 space-y-2">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      By Industry
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {VERTICALS.map((v) => (
                        <Link
                          key={v.slug}
                          href={`/categories/${v.slug}`}
                          onClick={() => setToolsMenuOpen(false)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-border bg-surface-subtle hover:bg-surface-hover hover:border-border-strong text-[11px] font-medium text-foreground transition"
                        >
                          <VerticalIcon iconName={v.iconName} className={`w-3 h-3 ${v.iconColor}`} />
                          <span>{v.shortName}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border/80 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      All {TOOLS.length} tools execute 100% locally in your browser
                    </span>
                    <Link
                      href="/#tools"
                      onClick={() => setToolsMenuOpen(false)}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-500"
                    >
                      Browse all {TOOLS.length} <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="hidden sm:flex items-center justify-between gap-3 w-full max-w-xs h-9 bg-surface-subtle/90 dark:bg-surface-subtle/80 hover:bg-surface-hover/70 dark:hover:bg-surface-hover border border-border hover:border-border-strong rounded-lg px-3 text-xs text-muted-foreground transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <span className="truncate">Search 100 local tools...</span>
            </span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-surface dark:bg-zinc-950 border border-border text-[10px] font-mono text-muted-foreground shrink-0">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="sm:hidden p-2 rounded-lg bg-surface-subtle dark:bg-surface-subtle border border-border text-foreground"
              aria-label="Open tool search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-surface-subtle hover:bg-surface-hover dark:bg-surface-subtle dark:hover:bg-surface-hover border border-border text-foreground text-xs font-medium transition cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden lg:inline">Workflow Finder</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center h-8 w-8 rounded-lg bg-surface-subtle hover:bg-surface-hover dark:bg-surface-subtle dark:hover:bg-surface-hover border border-border text-muted-foreground transition cursor-pointer"
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <Link
              href="/intranet"
              className="hidden md:inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 border border-emerald-600 text-white text-xs font-semibold shadow-sm transition"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Self-Host / Intranet</span>
            </Link>

            <NetworkStatusPill />
          </div>
        </div>
      </header>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <WorkflowFinder open={chatOpen} onOpenChange={setChatOpen} />
    </>
  );
}