'use client';

import { useState, useMemo, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ShareButton from '@/components/ShareButton';
import { TOOLS, CATEGORIES, type ToolCategory, type MicroTool } from '@/config/tools';
import {
  getFavorites,
  getRecents,
  toggleFavorite,
  detectMagicText,
  detectMagicFile,
  saveMagicPayload,
  PREFS_UPDATED_EVENT,
  type MagicMatch,
} from '@/lib/toolPreferences';
import {
  getAllToolKpis,
  recordToolEvent,
  ANALYTICS_UPDATED_EVENT,
  formatCompactCount,
  EMPTY_KPI,
  type ToolKpiRecord,
} from '@/lib/toolAnalytics';
import {
  Search,
  ArrowRight,
  Sparkles,
  Layers,
  Star,
  Clock,
  Wand2,
  Upload,
  ChevronDown,
  Eye,
  Zap,
  Share2,
  Activity,
} from 'lucide-react';

const PAGE_SIZE = 24;

const HERO_WEDGE_SLUGS = [
  'pdf-merger',
  'json-formatter-validator',
  'jwt-decoder',
  'jpg-png-to-webp-converter',
  'qr-code-generator',
];

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Retention & KPI state
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [kpis, setKpis] = useState<Record<string, ToolKpiRecord>>({});

  // Magic Paste Auto-Router state
  const [magicInput, setMagicInput] = useState('');
  const [magicMatch, setMagicMatch] = useState<MagicMatch | null>(null);
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const syncPrefs = () => {
      setFavorites(getFavorites());
      setRecents(getRecents());
    };
    const syncKpis = () => {
      setKpis(getAllToolKpis());
    };
    syncPrefs();
    syncKpis();
    window.addEventListener(PREFS_UPDATED_EVENT, syncPrefs);
    window.addEventListener(ANALYTICS_UPDATED_EVENT, syncKpis);
    return () => {
      window.removeEventListener(PREFS_UPDATED_EVENT, syncPrefs);
      window.removeEventListener(ANALYTICS_UPDATED_EVENT, syncKpis);
    };
  }, []);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, selectedCategory]);

  const handleMagicTextChange = (val: string) => {
    setMagicInput(val);
    setMagicMatch(detectMagicText(val));
  };

  const launchMagicMatch = (match: MagicMatch | null) => {
    if (!match) return;
    recordToolEvent(match.slug, 'clicks');
    if (magicInput.trim()) {
      saveMagicPayload(match.slug, magicInput.trim());
    }
    router.push(`/tools/${match.slug}`);
  };

  const handleMagicDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const detected = detectMagicFile(file);
      setMagicInput('');
      setMagicMatch(detected);
    }
  };

  const heroWedgeTools = useMemo(
    () =>
      HERO_WEDGE_SLUGS.map((slug) => TOOLS.find((t) => t.slug === slug)).filter(
        (t): t is MicroTool => Boolean(t)
      ),
    []
  );

  const pinnedTools = useMemo(
    () =>
      favorites
        .map((slug) => TOOLS.find((t) => t.slug === slug))
        .filter((t): t is MicroTool => Boolean(t)),
    [favorites]
  );

  const recentTools = useMemo(
    () =>
      recents
        .filter((slug) => !favorites.includes(slug))
        .map((slug) => TOOLS.find((t) => t.slug === slug))
        .filter((t): t is MicroTool => Boolean(t))
        .slice(0, 6),
    [recents, favorites]
  );

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const matchesCat = selectedCategory === 'All' || tool.category === selectedCategory;
      const matchesQuery =
        !q ||
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.tech.toLowerCase().includes(q) ||
        String(tool.id) === q;
      return matchesCat && matchesQuery;
    });
  }, [query, selectedCategory]);

  const visibleTools = filteredTools.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredTools.length - visibleTools.length);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12 space-y-12">
        {/* Hero Wedge + Airplane-Mode Hook */}
        <section className="text-center max-w-3xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> 0 Bytes Uploaded • Turn Off Wi-Fi &amp; Test Any Tool
          </div>

          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
            The <span className="text-indigo-400">Airplane-Mode</span> Utility Suite
          </h1>

          <p className="text-slate-400 text-base">
            Merge confidential PDFs, strip photo EXIF, inspect JWTs, diff code, and generate QR codes 100% locally in your browser—no accounts, no file limits, no server uploads.
          </p>

          {/* Universal Magic Paste Auto-Router */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleMagicDrop}
            className={`text-left bg-slate-900/90 border rounded-2xl p-3.5 shadow-xl transition ${
              dragOver ? 'border-indigo-400 bg-indigo-950/30' : 'border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Wand2 className="w-4 h-4 text-indigo-400 shrink-0 ml-1" />
              <input
                type="text"
                value={magicInput}
                onChange={(e) => handleMagicTextChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && magicMatch) {
                    launchMagicMatch(magicMatch);
                  }
                }}
                placeholder="Magic Paste: paste a JWT, JSON, SQL, cURL, Cron, SVG, URL — or drop a PDF/Image here..."
                className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 focus:outline-none py-1.5"
              />
              <label className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 cursor-pointer shrink-0 transition">
                <Upload className="w-3.5 h-3.5 text-indigo-400" /> Drop File
                <input
                  type="file"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setMagicMatch(detectMagicFile(f));
                  }}
                  className="hidden"
                />
              </label>
            </div>

            {magicMatch && (
              <div className="mt-3 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-emerald-400 font-medium">{magicMatch.reason}</span>
                <button
                  type="button"
                  onClick={() => launchMagicMatch(magicMatch)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
                >
                  Open in {magicMatch.label} <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Popular Wedge */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold mr-1">
              Popular:
            </span>
            {heroWedgeTools.map((tool) => (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                onClick={() => recordToolEvent(tool.slug, 'clicks')}
                className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-indigo-600/20 border border-slate-800 hover:border-indigo-500/40 text-xs font-medium text-slate-300 hover:text-indigo-200 transition"
              >
                {tool.name}
              </Link>
            ))}
          </div>
        </section>

        {/* Pinned & Recent Retention Shelf */}
        {(pinnedTools.length > 0 || recentTools.length > 0) && (
          <section className="grid md:grid-cols-2 gap-4">
            {pinnedTools.length > 0 && (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <Star className="w-3.5 h-3.5 fill-amber-400" /> Pinned Favorites
                </div>
                <div className="flex flex-wrap gap-2">
                  {pinnedTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      onClick={() => recordToolEvent(tool.slug, 'clicks')}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-semibold text-white transition"
                    >
                      {tool.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {recentTools.length > 0 && (
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" /> Recently Used
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      onClick={() => recordToolEvent(tool.slug, 'clicks')}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-300 hover:text-white transition"
                    >
                      {tool.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Full Catalog Directory */}
        <section id="tools" className="space-y-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:max-w-md">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Filter ${TOOLS.length} tools by name, tech, or keyword...`}
                className="w-full bg-slate-900 border border-slate-800 focus:border-indigo-500 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  selectedCategory === 'All'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                All ({TOOLS.length})
              </button>
              {CATEGORIES.map((cat) => {
                const count = TOOLS.filter((t) => t.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 border-b border-slate-800/80 pb-3">
            <span className="inline-flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              Showing <strong className="text-slate-300">{visibleTools.length}</strong> of{' '}
              <strong className="text-slate-300">{filteredTools.length}</strong> utilities
            </span>
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="text-indigo-400 hover:underline"
              >
                Clear filter
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleTools.map((tool) => {
              const isFav = favorites.includes(tool.slug);
              const stat = kpis[tool.slug] || EMPTY_KPI;

              return (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  onClick={() => recordToolEvent(tool.slug, 'clicks')}
                  className="group bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 flex flex-col justify-between transition"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-indigo-400 font-medium">{tool.category}</span>
                      <div className="flex items-center gap-1">
                        <span className="text-slate-600 font-mono mr-1">
                          #{String(tool.id).padStart(3, '0')}
                        </span>
                        <ShareButton
                          slug={tool.slug}
                          name={tool.name}
                          description={tool.description}
                          variant="icon"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setFavorites(toggleFavorite(tool.slug));
                          }}
                          className={`p-1 rounded-md transition ${
                            isFav
                              ? 'text-amber-400'
                              : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/80'
                          }`}
                          title={isFav ? 'Unpin tool' : 'Pin tool'}
                          aria-label={isFav ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                        >
                          <Star className={`w-3.5 h-3.5 ${isFav ? 'fill-amber-400' : ''}`} />
                        </button>
                      </div>
                    </div>

                    <h2 className="text-base font-bold text-white group-hover:text-indigo-300 transition">
                      {tool.name}
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">{tool.description}</p>
                  </div>

                  {/* Compact Bottom KPI Row + Open Action */}
                  <div className="pt-3.5 mt-4 border-t border-slate-800/70 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-500">
                      <span className="inline-flex items-center gap-1" title="Views">
                        <Eye className="w-3 h-3 text-sky-400/80" />
                        {formatCompactCount(stat.views)}
                      </span>
                      <span className="inline-flex items-center gap-1" title="Used / Runs">
                        <Zap className="w-3 h-3 text-indigo-400/80" />
                        {formatCompactCount(stat.uses)}
                      </span>
                      <span className="inline-flex items-center gap-1" title="Clicks">
                        <Activity className="w-3 h-3 text-violet-400/80" />
                        {formatCompactCount(stat.clicks)}
                      </span>
                      <span className="inline-flex items-center gap-1" title="Shares">
                        <Share2 className="w-3 h-3 text-emerald-400/80" />
                        {formatCompactCount(stat.shares)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[11px] font-mono text-slate-500">{tool.tech}</span>
                      <span className="inline-flex items-center gap-1 text-indigo-400 font-semibold group-hover:translate-x-0.5 transition-transform">
                        Open <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {remainingCount > 0 && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-white transition"
              >
                <ChevronDown className="w-4 h-4 text-indigo-400" />
                Load More Tools ({remainingCount} remaining)
              </button>
            </div>
          )}
        </section>
      </main>

      <footer className="border-t border-slate-800 py-8 text-center text-xs text-slate-500">
        QuickTools • {TOOLS.length} Client-Side Micro-Tools • 0 Bytes Uploaded • Press Ctrl+K Anytime
      </footer>
    </div>
  );
}