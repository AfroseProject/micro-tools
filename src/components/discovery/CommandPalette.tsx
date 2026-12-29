'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { TOOLS, type MicroTool } from '@/config/tools';
import { recordToolEvent } from '@/lib/analytics/tool-analytics';
import {
  getFavorites,
  getRecents,
  toggleFavorite,
  PREFS_UPDATED_EVENT,
} from '@/lib/preferences/tool-preferences';
import { Badge } from '@/components/ui/Badge';
import { Search, Star, Clock, ArrowRight, X } from 'lucide-react';

const MAX_RESULTS = 12;

export default function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      setFavorites(getFavorites());
      setRecents(getRecents());
    };
    sync();
    window.addEventListener(PREFS_UPDATED_EVENT, sync);
    return () => window.removeEventListener(PREFS_UPDATED_EVENT, sync);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const results = useMemo<MicroTool[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const prioritySlugs = Array.from(new Set([...favorites, ...recents]));
      const prioritized = prioritySlugs
        .map((s) => TOOLS.find((t) => t.slug === s))
        .filter((t): t is MicroTool => Boolean(t));

      if (prioritized.length >= MAX_RESULTS) {
        return prioritized.slice(0, MAX_RESULTS);
      }

      const fallback = TOOLS.filter((t) => !prioritySlugs.includes(t.slug));
      return [...prioritized, ...fallback].slice(0, MAX_RESULTS);
    }

    return TOOLS.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.slug.includes(q) ||
        String(t.id) === q
    ).slice(0, MAX_RESULTS);
  }, [query, favorites, recents]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const navigateTo = (slug: string) => {
    recordToolEvent(slug, 'clicks');
    onOpenChange(false);
    router.push(`/tools/${slug}`);
  };

  const handleKeyNav = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      navigateTo(results[activeIndex].slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-start justify-center pt-[12vh] px-4"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-xl bg-surface border border-border rounded-xl shadow-2xl shadow-black/70 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 h-12 border-b border-border/90">
          <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyNav}
            placeholder="Search tools (PDF Redactor, JWT, WEBP, QR, Regex)..."
            className="flex-1 bg-transparent text-sm text-foreground placeholder-muted-foreground focus:outline-none"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="p-1 text-muted-foreground hover:text-foreground rounded-md hover:bg-surface-subtle/80"
            aria-label="Close command palette"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto p-1.5 space-y-0.5">
          {results.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              No matching tools found for &ldquo;{query}&rdquo;
            </div>
          ) : (
            results.map((tool, idx) => {
              const isFav = favorites.includes(tool.slug);
              const isRecent = recents.includes(tool.slug);
              const active = idx === activeIndex;

              return (
                <div
                  key={tool.slug}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => navigateTo(tool.slug)}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition ${
                    active
                      ? 'bg-indigo-500/15 border border-indigo-500/35'
                      : 'border border-transparent hover:bg-surface-subtle/50'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-sm font-medium text-foreground truncate">
                        {tool.name}
                      </span>
                      <Badge variant="default" className="hidden sm:inline-flex text-[10px] py-0">
                        {tool.category.split(',')[0]}
                      </Badge>
                      {isFav && (
                        <Badge variant="warning" className="text-[10px] py-0">
                          Pinned
                        </Badge>
                      )}
                      {!isFav && isRecent && !query && (
                        <Clock className="w-3 h-3 text-muted-foreground shrink-0" />
                      )}
                    </div>
                    <div className="text-[11px] text-muted-foreground truncate">{tool.description}</div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFavorites(toggleFavorite(tool.slug));
                      }}
                      className={`p-1.5 rounded-md transition ${
                        isFav
                          ? 'text-amber-400 hover:bg-amber-500/10'
                          : 'text-muted-foreground hover:text-foreground hover:bg-surface-subtle'
                      }`}
                      title={isFav ? 'Unpin tool' : 'Pin tool'}
                    >
                      <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                    </button>
                    <ArrowRight className="w-3.5 h-3.5 text-muted-foreground" />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-border/90 bg-surface-subtle/70 flex items-center justify-between text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded bg-surface border border-border font-mono text-[10px]">
                ↑↓
              </kbd>
              Navigate
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded bg-surface border border-border font-mono text-[10px]">
                Enter
              </kbd>
              Open
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1 py-0.5 rounded bg-surface border border-border font-mono text-[10px]">
                Esc
              </kbd>
              Close
            </span>
          </div>
          <span className="font-mono">{TOOLS.length} local tools</span>
        </div>
      </div>
    </div>
  );
}