'use client';

import { useState, useEffect } from 'react';
import {
  getToolKpi,
  ANALYTICS_UPDATED_EVENT,
  formatCompactCount,
  formatRelativeTime,
  EMPTY_KPI,
  type ToolKpiRecord,
} from '@/lib/analytics/tool-analytics';
import {
  getFavorites,
  toggleFavorite,
  PREFS_UPDATED_EVENT,
} from '@/lib/preferences/tool-preferences';
import ShareButton from '@/components/sharing/ShareButton';
import {
  Eye,
  Zap,
  Activity,
  Share2,
  Star,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface ToolKpiBarProps {
  slug: string;
  name: string;
  description: string;
  tech: string;
}

export default function ToolKpiBar({
  slug,
  name,
  description,
  tech,
}: ToolKpiBarProps) {
  const [kpi, setKpi] = useState<ToolKpiRecord>(EMPTY_KPI);
  const [isPinned, setIsPinned] = useState(false);

  useEffect(() => {
    const sync = () => {
      setKpi(getToolKpi(slug));
      setIsPinned(getFavorites().includes(slug));
    };
    sync();
    window.addEventListener(ANALYTICS_UPDATED_EVENT, sync);
    window.addEventListener(PREFS_UPDATED_EVENT, sync);
    return () => {
      window.removeEventListener(ANALYTICS_UPDATED_EVENT, sync);
      window.removeEventListener(PREFS_UPDATED_EVENT, sync);
    };
  }, [slug]);

  const handlePinToggle = () => {
    const next = toggleFavorite(slug);
    setIsPinned(next.includes(slug));
  };

  return (
    <section className="rounded-xl border border-border bg-surface p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tool Telemetry &amp; Workspace KPIs
          </h2>
          <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline">
            · Local Device Metrics
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[11px] font-mono">
            <ShieldCheck className="w-3.5 h-3.5" /> 0 B Uploaded · {tech}
          </span>
          <ShareButton slug={slug} name={name} description={description} variant="pill" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        <KpiTile
          icon={<Eye className="w-3.5 h-3.5 text-sky-400" />}
          label="Views"
          value={formatCompactCount(kpi.views)}
        />
        <KpiTile
          icon={<Zap className="w-3.5 h-3.5 text-indigo-400" />}
          label="Used (Runs)"
          value={formatCompactCount(kpi.uses)}
        />
        <KpiTile
          icon={<Activity className="w-3.5 h-3.5 text-violet-400" />}
          label="Clicks"
          value={formatCompactCount(kpi.clicks)}
        />
        <KpiTile
          icon={<Share2 className="w-3.5 h-3.5 text-emerald-400" />}
          label="Shared"
          value={formatCompactCount(kpi.shares)}
        />
        <button
          type="button"
          onClick={handlePinToggle}
          className={`text-left rounded-lg p-3 border transition cursor-pointer ${
            isPinned
              ? 'bg-amber-500/10 border-amber-500/40'
              : 'bg-surface-subtle border-border hover:border-border-strong'
          }`}
        >
          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>Pinned</span>
            <Star
              className={`w-3.5 h-3.5 ${
                isPinned ? 'fill-amber-400 text-amber-500 dark:text-amber-400' : 'text-muted-foreground'
              }`}
            />
          </div>
          <div
            className={`text-sm font-semibold mt-1 ${
              isPinned ? 'text-amber-700 dark:text-amber-300' : 'text-foreground'
            }`}
          >
            {isPinned ? 'Pinned' : 'No'}
          </div>
        </button>
        <KpiTile
          icon={<Clock className="w-3.5 h-3.5 text-muted-foreground" />}
          label="Last Active"
          value={formatRelativeTime(kpi.lastUsedAt)}
          compactText
        />
      </div>
    </section>
  );
}

function KpiTile({
  icon,
  label,
  value,
  compactText,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  compactText?: boolean;
}) {
  return (
    <div className="bg-surface-subtle border border-border rounded-lg p-3">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>{label}</span>
        {icon}
      </div>
      <div
        className={`font-semibold text-foreground mt-1 truncate tabular-nums ${
          compactText ? 'text-xs pt-0.5' : 'text-base font-mono'
        }`}
      >
        {value}
      </div>
    </div>
  );
}