'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import type { MicroTool, ToolCategory } from '@/config/tools';
import type { VerticalMeta } from '@/config/verticals';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  getFavorites,
  toggleFavorite,
  PREFS_UPDATED_EVENT,
} from '@/lib/preferences/tool-preferences';
import {
  getAllToolKpis,
  recordToolEvent,
  ANALYTICS_UPDATED_EVENT,
  formatCompactCount,
  EMPTY_KPI,
  type ToolKpiRecord,
} from '@/lib/analytics/tool-analytics';
import {
  Search,
  Star,
  ArrowRight,
  Zap,
  FileText,
  Image as ImageIcon,
  Code2,
  Lock,
  Calculator,
  Type,
  X,
} from 'lucide-react';

interface StaticCategoryAccent {
  shortLabel: string;
  iconBox: string;
  iconColor: string;
  pillClass: string;
  cardHoverBorder: string;
  activeTabClass: string;
}

const STATIC_CATEGORY_ACCENTS: Record<ToolCategory, StaticCategoryAccent> = {
  'PDF & Document Processing': {
    shortLabel: 'PDF & Docs',
    iconBox: 'bg-rose-100 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30',
    iconColor: 'text-rose-600 dark:text-rose-400',
    pillClass:
      'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/25',
    cardHoverBorder: 'hover:border-rose-300 dark:hover:border-rose-500/50',
    activeTabClass: 'bg-rose-600 text-white border-rose-600',
  },
  'Image, Media & Graphics': {
    shortLabel: 'Image & Media',
    iconBox: 'bg-amber-100 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    pillClass:
      'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25',
    cardHoverBorder: 'hover:border-amber-300 dark:hover:border-amber-500/50',
    activeTabClass: 'bg-amber-600 text-white border-amber-600',
  },
  'Developer, API & Code': {
    shortLabel: 'Developer',
    iconBox: 'bg-indigo-100 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    pillClass:
      'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-500/25',
    cardHoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-500/50',
    activeTabClass: 'bg-indigo-600 text-white border-indigo-600',
  },
  'Cryptography & Security': {
    shortLabel: 'Crypto & Security',
    iconBox: 'bg-emerald-100 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    pillClass:
      'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25',
    cardHoverBorder: 'hover:border-emerald-300 dark:hover:border-emerald-500/50',
    activeTabClass: 'bg-emerald-600 text-white border-emerald-600',
  },
  'Financial & Calculators': {
    shortLabel: 'Financial',
    iconBox: 'bg-violet-100 dark:bg-violet-500/15 border-violet-200 dark:border-violet-500/30',
    iconColor: 'text-violet-600 dark:text-violet-400',
    pillClass:
      'bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-200/80 dark:border-violet-500/25',
    cardHoverBorder: 'hover:border-violet-300 dark:hover:border-violet-500/50',
    activeTabClass: 'bg-violet-600 text-white border-violet-600',
  },
  'Text, Writing & SEO': {
    shortLabel: 'Text & SEO',
    iconBox: 'bg-sky-100 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30',
    iconColor: 'text-sky-600 dark:text-sky-400',
    pillClass:
      'bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/25',
    cardHoverBorder: 'hover:border-sky-300 dark:hover:border-sky-500/50',
    activeTabClass: 'bg-sky-600 text-white border-sky-600',
  },
};

const CATEGORY_DISPLAY_ORDER: ToolCategory[] = [
  'PDF & Document Processing',
  'Image, Media & Graphics',
  'Developer, API & Code',
  'Cryptography & Security',
  'Financial & Calculators',
  'Text, Writing & SEO',
];

function CategoryIcon({
  category,
  className = 'w-4 h-4',
}: {
  category: ToolCategory;
  className?: string;
}) {
  const color = STATIC_CATEGORY_ACCENTS[category].iconColor;
  switch (category) {
    case 'PDF & Document Processing':
      return <FileText className={`${className} ${color}`} aria-hidden="true" />;
    case 'Image, Media & Graphics':
      return <ImageIcon className={`${className} ${color}`} aria-hidden="true" />;
    case 'Developer, API & Code':
      return <Code2 className={`${className} ${color}`} aria-hidden="true" />;
    case 'Cryptography & Security':
      return <Lock className={`${className} ${color}`} aria-hidden="true" />;
    case 'Financial & Calculators':
      return <Calculator className={`${className} ${color}`} aria-hidden="true" />;
    case 'Text, Writing & SEO':
      return <Type className={`${className} ${color}`} aria-hidden="true" />;
  }
}

export default function VerticalCatalogView({
  vertical,
  tools,
}: {
  vertical: VerticalMeta;
  tools: MicroTool[];
}) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ToolCategory>('All');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [kpiMap, setKpiMap] = useState<Record<string, ToolKpiRecord>>({});

  useEffect(() => {
    const syncPrefs = () => setFavorites(getFavorites());
    const syncKpis = () => setKpiMap(getAllToolKpis());

    syncPrefs();
    syncKpis();
    window.addEventListener(PREFS_UPDATED_EVENT, syncPrefs);
    window.addEventListener(ANALYTICS_UPDATED_EVENT, syncKpis);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, syncPrefs);
      window.removeEventListener(ANALYTICS_UPDATED_EVENT, syncKpis);
    };
  }, []);

  const availableCategories = useMemo(() => {
    const counts = new Map<ToolCategory, number>();
    for (const tool of tools) {
      counts.set(tool.category, (counts.get(tool.category) ?? 0) + 1);
    }
    return CATEGORY_DISPLAY_ORDER.filter((cat) => (counts.get(cat) ?? 0) > 0).map((cat) => ({
      category: cat,
      count: counts.get(cat) ?? 0,
    }));
  }, [tools]);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tools.filter((tool) => {
      if (activeCategory !== 'All' && tool.category !== activeCategory) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.tech.toLowerCase().includes(q) ||
        tool.slug.includes(q) ||
        String(tool.id) === q
      );
    });
  }, [tools, search, activeCategory]);

  const handleTogglePin = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites(toggleFavorite(slug));
  };

  return (
    <section aria-label={`${vertical.name} tool catalog`} className="space-y-5">
      {/* Search + Scoped Technical Category Filter Bar */}
      <div className="space-y-3 pb-3 border-b border-border/80">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Filter ${tools.length} ${vertical.shortName.toLowerCase()} tools...`}
              aria-label={`Filter ${vertical.name} tools`}
              className="pl-9 pr-8 bg-surface"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear filter search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="text-xs text-muted-foreground font-mono shrink-0 tabular-nums">
            Showing {filteredTools.length} of {tools.length} utilities
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
              activeCategory === 'All'
                ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-slate-900 dark:border-zinc-100 shadow-xs'
                : 'bg-surface text-muted-foreground border-border hover:text-foreground hover:border-border-strong'
            }`}
          >
            All <span className="ml-1 font-mono opacity-75">{tools.length}</span>
          </button>

          {availableCategories.map(({ category, count }) => {
            const active = activeCategory === category;
            const accent = STATIC_CATEGORY_ACCENTS[category];
            return (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? `${accent.activeTabClass} shadow-xs`
                    : 'bg-surface text-muted-foreground border-border hover:text-foreground hover:border-border-strong'
                }`}
              >
                <span>{accent.shortLabel}</span>
                <span className="font-mono opacity-75">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive Canonical Tool Grid */}
      {filteredTools.length === 0 ? (
        <Card className="py-14 px-6 text-center space-y-3">
          <p className="text-sm text-muted-foreground">
            No {vertical.shortName.toLowerCase()} tools matched &ldquo;{search}&rdquo;.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSearch('');
              setActiveCategory('All');
            }}
          >
            Reset filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {filteredTools.map((tool) => {
            const isPinned = favorites.includes(tool.slug);
            const kpi = kpiMap[tool.slug] ?? EMPTY_KPI;
            const accent = STATIC_CATEGORY_ACCENTS[tool.category];

            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                onClick={() => recordToolEvent(tool.slug, 'clicks')}
                className={`group rounded-xl border border-border bg-surface p-4 shadow-sm hover:shadow-md transition hover:-translate-y-0.5 flex flex-col justify-between gap-3 ${accent.cardHoverBorder}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-xl border shrink-0 ${accent.iconBox}`}
                    >
                      <CategoryIcon category={tool.category} className="w-4 h-4" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${accent.pillClass}`}
                      >
                        {accent.shortLabel}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => handleTogglePin(e, tool.slug)}
                        aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                        className={`p-1 rounded-md transition cursor-pointer shrink-0 ${
                          isPinned
                            ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10'
                            : 'text-muted-foreground/60 hover:text-foreground hover:bg-surface-subtle'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-foreground group-hover:text-indigo-600 dark:group-hover:text-white line-clamp-1">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                      {tool.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/70 text-[11px]">
                  <span className="text-muted-foreground font-medium">
                    {kpi.uses > 0 ? (
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums text-foreground/80">
                        <Zap className="w-3 h-3 text-indigo-500" />
                        {formatCompactCount(kpi.uses)} runs
                      </span>
                    ) : (
                      '100% browser-local'
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                    Open <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
