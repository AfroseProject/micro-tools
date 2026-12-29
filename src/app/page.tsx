'use client';

import { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import { VerticalIcon } from '@/components/discovery/VerticalIcon';
import {
  TOOLS,
  CATEGORIES,
  getVerticalCounts,
  type ToolCategory,
  type IndustryVertical,
  type MicroTool,
} from '@/config/tools';
import { VERTICALS, isIndustryVertical } from '@/config/verticals';
import { stagePendingFile } from '@/lib/browser/pending-file-handoff';
import {
  getFavorites,
  getRecents,
  toggleFavorite,
  detectMagicText,
  detectMagicFile,
  saveMagicPayload,
  PREFS_UPDATED_EVENT,
  type MagicMatch,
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
  ArrowRight,
  Star,
  Clock,
  Wand2,
  Upload,
  ChevronDown,
  ShieldCheck,
  FileText,
  Image as ImageIcon,
  Code2,
  Lock,
  Calculator,
  Type,
  Zap,
} from 'lucide-react';

const PAGE_SIZE = 24;

const POPULAR_ITEMS: Array<{ slug: string; label: string }> = [
  { slug: 'pdf-redactor', label: 'PDF Redactor' },
  { slug: 'pdf-merger', label: 'PDF Merger' },
  { slug: 'json-formatter-validator', label: 'JSON Formatter' },
  { slug: 'jwt-decoder', label: 'JWT Decoder' },
  { slug: 'jpg-png-to-webp-converter', label: 'JPG to WEBP' },
  { slug: 'qr-code-generator', label: 'QR Generator' },
];

interface CategoryTheme {
  shortLabel: string;
  tagline: string;
  featuredSlug: string;
  featuredLabel: string;
  showcaseBg: string;
  showcaseBorder: string;
  iconBox: string;
  iconColor: string;
  pillClass: string;
  cardHoverBorder: string;
  activeTabClass: string;
}

const CATEGORY_THEMES: Record<ToolCategory, CategoryTheme> = {
  'PDF & Document Processing': {
    shortLabel: 'PDF & Docs',
    tagline: 'Merge, split, compress, protect, and permanently redact sensitive PDFs locally.',
    featuredSlug: 'pdf-redactor',
    featuredLabel: 'PDF Redactor',
    showcaseBg: 'bg-rose-50/70 dark:bg-rose-950/20',
    showcaseBorder: 'border-rose-200/80 dark:border-rose-500/25 hover:border-rose-400 dark:hover:border-rose-400/60',
    iconBox: 'bg-rose-100 dark:bg-rose-500/15 border-rose-200 dark:border-rose-500/30',
    iconColor: 'text-rose-600 dark:text-rose-400',
    pillClass: 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-200/80 dark:border-rose-500/25',
    cardHoverBorder: 'hover:border-rose-300 dark:hover:border-rose-500/50',
    activeTabClass: 'bg-rose-600 text-white border-rose-600',
  },
  'Image, Media & Graphics': {
    shortLabel: 'Image & Media',
    tagline: 'Convert WEBP/PNG/JPG, strip EXIF, remove backgrounds, and optimize SVGs.',
    featuredSlug: 'jpg-png-to-webp-converter',
    featuredLabel: 'JPG to WEBP',
    showcaseBg: 'bg-amber-50/70 dark:bg-amber-950/20',
    showcaseBorder: 'border-amber-200/80 dark:border-amber-500/25 hover:border-amber-400 dark:hover:border-amber-400/60',
    iconBox: 'bg-amber-100 dark:bg-amber-500/15 border-amber-200 dark:border-amber-500/30',
    iconColor: 'text-amber-600 dark:text-amber-400',
    pillClass: 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-500/25',
    cardHoverBorder: 'hover:border-amber-300 dark:hover:border-amber-500/50',
    activeTabClass: 'bg-amber-600 text-white border-amber-600',
  },
  'Developer, API & Code': {
    shortLabel: 'Developer',
    tagline: 'Format JSON/SQL, decode JWTs, test regex, diff code, and convert cURL.',
    featuredSlug: 'json-formatter-validator',
    featuredLabel: 'JSON Formatter',
    showcaseBg: 'bg-indigo-50/70 dark:bg-indigo-950/20',
    showcaseBorder: 'border-indigo-200/80 dark:border-indigo-500/25 hover:border-indigo-400 dark:hover:border-indigo-400/60',
    iconBox: 'bg-indigo-100 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    pillClass: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-200/80 dark:border-indigo-500/25',
    cardHoverBorder: 'hover:border-indigo-300 dark:hover:border-indigo-500/50',
    activeTabClass: 'bg-indigo-600 text-white border-indigo-600',
  },
  'Cryptography & Security': {
    shortLabel: 'Crypto & Security',
    tagline: 'Encrypt with AES-256-GCM, generate RSA keys, hash SHA-256, and check passwords.',
    featuredSlug: 'aes-encryptor-decryptor',
    featuredLabel: 'AES-256 Encryptor',
    showcaseBg: 'bg-emerald-50/70 dark:bg-emerald-950/20',
    showcaseBorder: 'border-emerald-200/80 dark:border-emerald-500/25 hover:border-emerald-400 dark:hover:border-emerald-400/60',
    iconBox: 'bg-emerald-100 dark:bg-emerald-500/15 border-emerald-200 dark:border-emerald-500/30',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    pillClass: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-500/25',
    cardHoverBorder: 'hover:border-emerald-300 dark:hover:border-emerald-500/50',
    activeTabClass: 'bg-emerald-600 text-white border-emerald-600',
  },
  'Financial & Calculators': {
    shortLabel: 'Financial',
    tagline: 'Model compound interest, mortgages, SaaS runway, ROI, and tax estimates.',
    featuredSlug: 'compound-interest-calculator',
    featuredLabel: 'Compound Interest',
    showcaseBg: 'bg-violet-50/70 dark:bg-violet-950/20',
    showcaseBorder: 'border-violet-200/80 dark:border-violet-500/25 hover:border-violet-400 dark:hover:border-violet-400/60',
    iconBox: 'bg-violet-100 dark:bg-violet-500/15 border-violet-200 dark:border-violet-500/30',
    iconColor: 'text-violet-600 dark:text-violet-400',
    pillClass: 'bg-violet-50 dark:bg-violet-500/10 text-violet-700 dark:text-violet-300 border-violet-200/80 dark:border-violet-500/25',
    cardHoverBorder: 'hover:border-violet-300 dark:hover:border-violet-500/50',
    activeTabClass: 'bg-violet-600 text-white border-violet-600',
  },
  'Text, Writing & SEO': {
    shortLabel: 'Text & SEO',
    tagline: 'Generate offline QR codes, preview OpenGraph tags, count words, and build sitemaps.',
    featuredSlug: 'qr-code-generator',
    featuredLabel: 'QR Generator',
    showcaseBg: 'bg-sky-50/70 dark:bg-sky-950/20',
    showcaseBorder: 'border-sky-200/80 dark:border-sky-500/25 hover:border-sky-400 dark:hover:border-sky-400/60',
    iconBox: 'bg-sky-100 dark:bg-sky-500/15 border-sky-200 dark:border-sky-500/30',
    iconColor: 'text-sky-600 dark:text-sky-400',
    pillClass: 'bg-sky-50 dark:bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-200/80 dark:border-sky-500/25',
    cardHoverBorder: 'hover:border-sky-300 dark:hover:border-sky-500/50',
    activeTabClass: 'bg-sky-600 text-white border-sky-600',
  },
};

const SHOWCASE_ORDER: ToolCategory[] = [
  'PDF & Document Processing',
  'Image, Media & Graphics',
  'Developer, API & Code',
  'Cryptography & Security',
  'Financial & Calculators',
  'Text, Writing & SEO',
];

const TRUST_STATS = [
  { value: '100', label: 'Local Tools', sub: '6 everyday categories' },
  { value: '0 Bytes', label: 'Uploaded', sub: 'Strict CSP zero-egress' },
  { value: '0', label: 'Ads or Sign-Ups', sub: 'Instant, clutter-free' },
  { value: '100%', label: 'Air-Gap Ready', sub: 'Self-hostable Docker' },
];

function CategoryIcon({ category, className = 'w-4 h-4' }: { category: ToolCategory; className?: string }) {
  const color = CATEGORY_THEMES[category].iconColor;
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

function CategoryQuerySync({
  onSelectCategoryFromUrl,
  onSelectVerticalFromUrl,
}: {
  onSelectCategoryFromUrl: (cat: 'All' | ToolCategory) => void;
  onSelectVerticalFromUrl: (v: 'All' | IndustryVertical) => void;
}) {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');
  const verticalParam = searchParams.get('vertical');

  useEffect(() => {
    let shouldScroll = false;

    if (categoryParam) {
      if (categoryParam === 'All') {
        onSelectCategoryFromUrl('All');
      } else {
        const matched = CATEGORIES.find((c) => c === categoryParam);
        if (matched) {
          onSelectCategoryFromUrl(matched);
          shouldScroll = true;
        }
      }
    }

    if (verticalParam) {
      if (verticalParam === 'All') {
        onSelectVerticalFromUrl('All');
      } else if (isIndustryVertical(verticalParam)) {
        onSelectVerticalFromUrl(verticalParam);
        shouldScroll = true;
      }
    }

    if (shouldScroll) {
      requestAnimationFrame(() => {
        document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [categoryParam, verticalParam, onSelectCategoryFromUrl, onSelectVerticalFromUrl]);

  return null;
}

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ToolCategory>('All');
  const [activeVertical, setActiveVertical] = useState<'All' | IndustryVertical>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [recents, setRecents] = useState<string[]>([]);
  const [kpiMap, setKpiMap] = useState<Record<string, ToolKpiRecord>>({});
  const [magicInput, setMagicInput] = useState('');
  const [magicDragOver, setMagicDragOver] = useState(false);

  useEffect(() => {
    const syncPrefs = () => {
      setFavorites(getFavorites());
      setRecents(getRecents());
    };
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

  const magicMatch = useMemo<MagicMatch | null>(() => detectMagicText(magicInput), [magicInput]);

  const filteredTools = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOOLS.filter((tool) => {
      const catMatch = activeCategory === 'All' || tool.category === activeCategory;
      if (!catMatch) return false;
      const vertMatch = activeVertical === 'All' || tool.verticals.includes(activeVertical);
      if (!vertMatch) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q) ||
        tool.category.toLowerCase().includes(q) ||
        tool.slug.includes(q) ||
        String(tool.id) === q
      );
    });
  }, [search, activeCategory, activeVertical]);

  const visibleTools = useMemo(
    () => filteredTools.slice(0, visibleCount),
    [filteredTools, visibleCount]
  );

  const pinnedTools = useMemo(
    () =>
      favorites
        .map((s) => TOOLS.find((t) => t.slug === s))
        .filter((t): t is MicroTool => Boolean(t)),
    [favorites]
  );

  const recentTools = useMemo(
    () =>
      recents
        .filter((s) => !favorites.includes(s))
        .map((s) => TOOLS.find((t) => t.slug === s))
        .filter((t): t is MicroTool => Boolean(t))
        .slice(0, 6),
    [recents, favorites]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: TOOLS.length };
    for (const c of CATEGORIES) {
      counts[c] = TOOLS.filter((t) => t.category === c).length;
    }
    return counts;
  }, []);

  const verticalCounts = useMemo(() => getVerticalCounts(), []);

  const handleMagicLaunch = () => {
    if (!magicMatch) return;
    saveMagicPayload(magicMatch.slug, magicInput.trim());
    recordToolEvent(magicMatch.slug, 'clicks');
    router.push(`/tools/${magicMatch.slug}`);
  };

  const handleMagicFile = async (file: File) => {
    const match = detectMagicFile(file);
    await stagePendingFile(match.slug, file);
    recordToolEvent(match.slug, 'clicks');
    router.push(`/tools/${match.slug}`);
  };

  const handleSelectCategory = useCallback((cat: 'All' | ToolCategory, scrollToGrid = false) => {
    setActiveCategory(cat);
    setVisibleCount(PAGE_SIZE);
    if (scrollToGrid) {
      document.getElementById('tools')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectCategoryFromUrl = useCallback(
    (cat: 'All' | ToolCategory) => {
      handleSelectCategory(cat, false);
    },
    [handleSelectCategory]
  );

  const handleSelectVertical = useCallback((v: 'All' | IndustryVertical) => {
    setActiveVertical(v);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const handleTogglePin = (e: React.MouseEvent, slug: string) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites(toggleFavorite(slug));
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#09090b] text-slate-900 dark:text-zinc-100">
      <Suspense fallback={null}>
        <CategoryQuerySync
          onSelectCategoryFromUrl={handleSelectCategoryFromUrl}
          onSelectVerticalFromUrl={handleSelectVertical}
        />
      </Suspense>
      <Navbar />

      {/* Chapter 1 — Clean Hero + Prominent Search/Drop Bar */}
      <section className="hero-pastel-glow border-b border-slate-200/70 dark:border-zinc-800/70">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 pt-12 pb-14 text-center space-y-6">
          <div className="flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              0 Bytes Uploaded · 100% Browser-Local · CSP Zero-Egress
            </span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-zinc-50 leading-[1.1]">
              Free, Private Tools That Never Leave Your Browser
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              100 fast PDF, image, developer, crypto, financial, and text utilities. No cloud
              uploads, no ads, no accounts—works even in Airplane Mode.
            </p>
          </div>

          {/* Elevated Search + Magic Paste / Drop Bar */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setMagicDragOver(true);
            }}
            onDragLeave={() => setMagicDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setMagicDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleMagicFile(file);
            }}
            className={`max-w-2xl mx-auto rounded-2xl border p-2 bg-white dark:bg-[#111113] shadow-md shadow-slate-900/5 dark:shadow-black/40 transition ${
              magicDragOver
                ? 'border-indigo-500 ring-4 ring-indigo-500/15'
                : 'border-slate-200 dark:border-zinc-800 focus-within:border-indigo-400 dark:focus-within:border-indigo-500/70'
            }`}
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400 dark:text-zinc-500 ml-3 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearch(val);
                  setMagicInput(val);
                  setVisibleCount(PAGE_SIZE);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && magicMatch && filteredTools.length === 0) {
                    handleMagicLaunch();
                  }
                }}
                placeholder="Search 100 tools or paste JWT, JSON, SQL, cURL, or drop a file..."
                className="flex-1 bg-transparent py-2.5 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setMagicInput('');
                  }}
                  className="px-2 py-1 text-xs text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-100 cursor-pointer"
                >
                  Clear
                </button>
              )}
              <label className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-slate-100 dark:bg-zinc-900 hover:bg-slate-200/80 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-xs font-semibold text-slate-700 dark:text-zinc-300 cursor-pointer shrink-0 transition">
                <Upload className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400" />
                <span className="hidden sm:inline">Drop File</span>
                <input
                  type="file"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleMagicFile(file);
                  }}
                />
              </label>
              <a
                href="#tools"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm shadow-indigo-600/25 shrink-0 transition"
              >
                Explore
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {magicMatch && (
              <div className="mt-2 pt-2 border-t border-slate-200/80 dark:border-zinc-800/80 px-2 flex items-center justify-between gap-3 text-left">
                <span className="inline-flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-300 truncate">
                  <Wand2 className="w-3.5 h-3.5 shrink-0" />
                  Detected: <strong className="text-slate-900 dark:text-zinc-100">{magicMatch.label}</strong>
                </span>
                <button
                  type="button"
                  onClick={handleMagicLaunch}
                  className="inline-flex items-center gap-1 h-7 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer transition"
                >
                  Open {magicMatch.label} <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Single-Row Popular Quick Chips */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <span className="text-slate-500 dark:text-zinc-500 font-medium mr-1">Popular:</span>
            {POPULAR_ITEMS.map((item) => (
              <Link
                key={item.slug}
                href={`/tools/${item.slug}`}
                onClick={() => recordToolEvent(item.slug, 'clicks')}
                className="px-2.5 py-1 rounded-full bg-white dark:bg-zinc-900 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-white font-medium whitespace-nowrap shadow-2xs transition"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-5 sm:px-6 py-12 space-y-14">
        {/* Chapter 2 — 6 Color-Coded Category Showcase Cards */}
        <section aria-label="Tool categories" className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-50">
                Browse by Category
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Pick a category to filter the catalog or jump straight to a featured tool.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SHOWCASE_ORDER.map((cat) => {
              const theme = CATEGORY_THEMES[cat];
              const isSelected = activeCategory === cat;
              return (
                <div
                  key={cat}
                  onClick={() => handleSelectCategory(cat, true)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectCategory(cat, true);
                    }
                  }}
                  className={`group rounded-2xl border p-5 cursor-pointer shadow-sm hover:shadow-md transition hover:-translate-y-0.5 flex flex-col justify-between gap-4 ${theme.showcaseBg} ${theme.showcaseBorder} ${
                    isSelected ? 'ring-2 ring-indigo-500/60' : ''
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl border shadow-2xs ${theme.iconBox}`}
                      >
                        <CategoryIcon category={cat} className="w-5 h-5" />
                      </div>
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold font-mono tabular-nums ${theme.pillClass}`}
                      >
                        {categoryCounts[cat]} Tools
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-slate-900 dark:text-zinc-50 group-hover:text-indigo-600 dark:group-hover:text-white transition">
                        {theme.shortLabel}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        {theme.tagline}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-900/5 dark:border-white/5 flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-zinc-500">Featured:</span>
                    <Link
                      href={`/tools/${theme.featuredSlug}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        recordToolEvent(theme.featuredSlug, 'clicks');
                      }}
                      className={`inline-flex items-center gap-1 font-semibold hover:underline ${theme.iconColor}`}
                    >
                      {theme.featuredLabel}
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Chapter 2B — Browse by Industry (6 Vertical Hubs) */}
        <section id="industries" aria-label="Browse by industry" className="space-y-4 scroll-mt-20">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-zinc-50">
                Browse by Industry
              </h2>
              <p className="text-xs text-slate-500 dark:text-zinc-400">
                Curated zero-egress tool collections organized for regulated teams and daily workflows.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {VERTICALS.map((v) => (
              <Link
                key={v.slug}
                href={`/categories/${v.slug}`}
                className={`group rounded-2xl border p-5 shadow-sm hover:shadow-md transition hover:-translate-y-0.5 flex flex-col justify-between gap-4 ${v.cardBg} ${v.cardBorder}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-xl border shadow-2xs ${v.iconBox}`}
                    >
                      <VerticalIcon iconName={v.iconName} className={`w-5 h-5 ${v.iconColor}`} />
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold font-mono tabular-nums ${v.pillClass}`}
                    >
                      {verticalCounts[v.slug]} Tools
                    </span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-base font-bold text-slate-900 dark:text-zinc-50 group-hover:text-indigo-600 dark:group-hover:text-white transition">
                      {v.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {v.tagline}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-900/5 dark:border-white/5 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-zinc-500 truncate pr-2">
                    {v.shortName} Hub
                  </span>
                  <span className={`inline-flex items-center gap-1 font-semibold shrink-0 ${v.iconColor}`}>
                    Explore <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Chapter 3 — Quantitative Trust Strip */}
        <section
          aria-label="Privacy and architecture guarantees"
          className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111113] shadow-sm p-6"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 divide-y lg:divide-y-0 lg:divide-x divide-slate-100 dark:divide-zinc-800/80">
            {TRUST_STATS.map((stat, idx) => (
              <div
                key={stat.label}
                className={`${idx > 0 ? 'pt-4 lg:pt-0 lg:pl-6' : ''} text-center lg:text-left`}
              >
                <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-zinc-50">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 mt-0.5">
                  {stat.label}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-zinc-500 mt-0.5">
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pinned & Recent Strip (Only when present) */}
        {(pinnedTools.length > 0 || recentTools.length > 0) && (
          <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-4 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              {pinnedTools.length > 0 && (
                <>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-300 mr-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-500" /> Pinned
                  </span>
                  {pinnedTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs font-medium text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-500/15 transition"
                    >
                      {tool.name}
                    </Link>
                  ))}
                </>
              )}
              {recentTools.length > 0 && (
                <>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 ml-2 mr-1">
                    <Clock className="w-3 h-3" /> Recent
                  </span>
                  {recentTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={`/tools/${tool.slug}`}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-xs font-medium text-slate-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-white transition"
                    >
                      {tool.name}
                    </Link>
                  ))}
                </>
              )}
            </div>
          </section>
        )}

        {/* Chapter 4 — Compact 3- to 4-Column Tool Grid */}
        <section id="tools" className="space-y-5 scroll-mt-20">
          {/* Category Filter Pills + Counter */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-zinc-800/80">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                  activeCategory === 'All'
                    ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-slate-900 dark:border-zinc-100 shadow-xs'
                    : 'bg-white dark:bg-zinc-900/70 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-zinc-100 hover:border-slate-300 dark:hover:border-zinc-700'
                }`}
              >
                All <span className="ml-1 font-mono opacity-75">{categoryCounts.All}</span>
              </button>
              {SHOWCASE_ORDER.map((cat) => {
                const active = activeCategory === cat;
                const theme = CATEGORY_THEMES[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleSelectCategory(cat)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap border transition cursor-pointer ${
                      active
                        ? `${theme.activeTabClass} shadow-xs`
                        : 'bg-white dark:bg-zinc-900/70 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:text-slate-900 dark:hover:text-zinc-100 hover:border-slate-300 dark:hover:border-zinc-700'
                    }`}
                  >
                    <span>{theme.shortLabel}</span>
                    <span className="font-mono opacity-75">{categoryCounts[cat]}</span>
                  </button>
                );
              })}
            </div>

            <div className="text-xs text-slate-500 dark:text-zinc-500 font-mono shrink-0 tabular-nums">
              Showing {visibleTools.length} of {filteredTools.length} utilities
            </div>
          </div>

          {/* Quick Industry Filter Pill Row */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mr-1">
              Industry:
            </span>
            <button
              type="button"
              onClick={() => handleSelectVertical('All')}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition cursor-pointer ${
                activeVertical === 'All'
                  ? 'bg-slate-900 dark:bg-zinc-100 text-white dark:text-zinc-950 border-slate-900 dark:border-zinc-100'
                  : 'bg-surface text-muted-foreground border-border hover:text-foreground hover:border-border-strong'
              }`}
            >
              All Industries
            </button>
            {VERTICALS.map((v) => {
              const active = activeVertical === v.slug;
              return (
                <button
                  key={v.slug}
                  type="button"
                  onClick={() => handleSelectVertical(active ? 'All' : v.slug)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap border transition cursor-pointer ${
                    active
                      ? `${v.activeTabClass} shadow-xs`
                      : 'bg-surface text-muted-foreground border-border hover:text-foreground hover:border-border-strong'
                  }`}
                >
                  <VerticalIcon
                    iconName={v.iconName}
                    className={`w-3 h-3 ${active ? 'text-white' : v.iconColor}`}
                  />
                  <span>{v.shortName}</span>
                  <span className="font-mono opacity-75">{verticalCounts[v.slug]}</span>
                </button>
              );
            })}
          </div>

          {/* 4-Column Benefit-Focused Cards */}
          {visibleTools.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111113] py-16 text-center space-y-3 shadow-xs">
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                No tools matched &ldquo;{search}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setMagicInput('');
                  setActiveCategory('All');
                  setActiveVertical('All');
                }}
                className="inline-flex items-center h-8 px-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 cursor-pointer transition"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {visibleTools.map((tool) => {
                const isPinned = favorites.includes(tool.slug);
                const kpi = kpiMap[tool.slug] ?? EMPTY_KPI;
                const theme = CATEGORY_THEMES[tool.category];

                return (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    onClick={() => recordToolEvent(tool.slug, 'clicks')}
                    className={`group rounded-xl border border-slate-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#111113] p-4 shadow-sm hover:shadow-md transition hover:-translate-y-0.5 flex flex-col justify-between gap-3 ${theme.cardHoverBorder}`}
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl border shrink-0 ${theme.iconBox}`}
                        >
                          <CategoryIcon category={tool.category} className="w-4 h-4" />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold ${theme.pillClass}`}
                          >
                            {theme.shortLabel}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleTogglePin(e, tool.slug)}
                            aria-label={isPinned ? `Unpin ${tool.name}` : `Pin ${tool.name}`}
                            className={`p-1 rounded-md transition cursor-pointer shrink-0 ${
                              isPinned
                                ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-500/10'
                                : 'text-slate-300 dark:text-zinc-600 hover:text-slate-600 dark:hover:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${isPinned ? 'fill-amber-400' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-white line-clamp-1">
                          {tool.name}
                        </h3>
                        <p className="text-xs text-slate-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                          {tool.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-zinc-800/70 text-[11px]">
                      <span className="text-slate-400 dark:text-zinc-500 font-medium">
                        {kpi.uses > 0 ? (
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-600 dark:text-zinc-400">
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

          {/* Load More */}
          {visibleTools.length < filteredTools.length && (
            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center gap-2 h-10 px-5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#111113] hover:bg-slate-50 dark:hover:bg-zinc-900 text-xs font-semibold text-slate-700 dark:text-zinc-200 shadow-xs cursor-pointer transition"
              >
                <ChevronDown className="w-4 h-4" />
                Load More Tools ({filteredTools.length - visibleTools.length} remaining)
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
