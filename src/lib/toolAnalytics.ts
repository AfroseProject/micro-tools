export const ANALYTICS_UPDATED_EVENT = 'qt:analytics-updated';
const KPI_STORAGE_KEY = 'qt_tool_kpis_v1';

export type ToolKpiEvent = 'views' | 'uses' | 'clicks' | 'shares';

export interface ToolKpiRecord {
  views: number;
  uses: number;
  clicks: number;
  shares: number;
  lastUsedAt: number | null;
}

export const EMPTY_KPI: ToolKpiRecord = {
  views: 0,
  uses: 0,
  clicks: 0,
  shares: 0,
  lastUsedAt: null,
};

function readStore(): Record<string, ToolKpiRecord> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(KPI_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, ToolKpiRecord>)
      : {};
  } catch {
    return {};
  }
}

function writeStore(store: Record<string, ToolKpiRecord>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(KPI_STORAGE_KEY, JSON.stringify(store));
    window.dispatchEvent(new Event(ANALYTICS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota issues
  }
}

export function getAllToolKpis(): Record<string, ToolKpiRecord> {
  return readStore();
}

export function getToolKpi(slug: string): ToolKpiRecord {
  const store = readStore();
  return store[slug] ? { ...EMPTY_KPI, ...store[slug] } : { ...EMPTY_KPI };
}

export function recordToolEvent(slug: string, event: ToolKpiEvent): ToolKpiRecord {
  if (typeof window === 'undefined') return { ...EMPTY_KPI };
  const store = readStore();
  const current: ToolKpiRecord = store[slug]
    ? { ...EMPTY_KPI, ...store[slug] }
    : { ...EMPTY_KPI };

  const updated: ToolKpiRecord = {
    ...current,
    [event]: current[event] + 1,
    lastUsedAt: event === 'uses' || event === 'views' ? Date.now() : current.lastUsedAt,
  };

  store[slug] = updated;
  writeStore(store);
  return updated;
}

export function formatCompactCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function formatRelativeTime(ts: number | null): string {
  if (!ts) return 'Just opened';
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return 'Just now';
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}