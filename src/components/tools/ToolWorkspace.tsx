'use client';

import { useRef, useEffect, useState, type ComponentType } from 'react';
import dynamic from 'next/dynamic';
import type { MicroTool } from '@/config/tools';
import { recordToolEvent } from '@/lib/toolAnalytics';
import {
  WORKSPACE_DOM_ID,
  parseSharedStateFromHash,
  applySharedStateToWorkspace,
} from '@/lib/urlState';
import { Link2, X } from 'lucide-react';

function EngineSkeleton() {
  return (
    <div className="space-y-4 animate-pulse py-4">
      <div className="h-10 w-2/3 bg-slate-800/80 rounded-xl" />
      <div className="h-36 w-full bg-slate-950 border border-slate-800 rounded-2xl" />
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="h-20 bg-slate-950 border border-slate-800 rounded-2xl" />
        <div className="h-20 bg-slate-950 border border-slate-800 rounded-2xl" />
        <div className="h-20 bg-slate-950 border border-slate-800 rounded-2xl" />
      </div>
    </div>
  );
}

// Future-proof 1,000+ tool extension map: add standalone tools (#101+) here
const CUSTOM_TOOL_LOADERS: Record<string, ComponentType<{ slug: string }>> = {};

const SUBMIT_ACTION_REGEX =
  /\b(generate|download|export|convert|merge|split|extract|compress|encrypt|decrypt|verify|format|minify|beautify|render|build|apply|number|strip|start|read aloud|create|calculate|run|obfuscate|unpack|randomize|regenerate|new phrase|add subscription|print|grab|remove duplicates|sort|reverse|trim|uppercase|lowercase|title case|sentence case|camelcase|pascalcase|snake_case|kebab-case|constant_case)\b/i;

const COPY_ACTION_REGEX = /\bcopy\b/i;

function hasExplicitSubmitButton(container: HTMLElement | null): boolean {
  if (!container) return false;
  const controls = container.querySelectorAll('button, a[download]');
  for (const el of Array.from(controls)) {
    if (el.getAttribute('data-run-action') === 'true') return true;
    if (el.tagName === 'A' && el.hasAttribute('download')) return true;
    const label = (el.textContent || el.getAttribute('aria-label') || '').trim();
    if (SUBMIT_ACTION_REGEX.test(label)) return true;
  }
  return false;
}

const ImageMediaToolsA = dynamic(
  () => import('@/components/tools/engines/ImageMediaToolsA'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const ImageMediaToolsB = dynamic(
  () => import('@/components/tools/engines/ImageMediaToolsB'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const PdfToolsA = dynamic(
  () => import('@/components/tools/engines/PdfToolsA'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const PdfToolsB = dynamic(
  () => import('@/components/tools/engines/PdfToolsB'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const DevCodeToolsA = dynamic(
  () => import('@/components/tools/engines/DevCodeToolsA'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const DevCodeToolsB = dynamic(
  () => import('@/components/tools/engines/DevCodeToolsB'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const CryptoSecurityTools = dynamic(
  () => import('@/components/tools/engines/CryptoSecurityTools'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const FinancialTools = dynamic(
  () => import('@/components/tools/engines/FinancialTools'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const TextSeoTools = dynamic(
  () => import('@/components/tools/engines/TextSeoTools'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);

export default function ToolWorkspace({ tool }: { tool: MicroTool }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastRunAtRef = useRef<number>(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHydratingRef = useRef<boolean>(false);
  const [sharedBanner, setSharedBanner] = useState<string | null>(null);

  useEffect(() => {
    lastRunAtRef.current = 0;
    setSharedBanner(null);

    let observer: MutationObserver | null = null;
    let applyTimer: ReturnType<typeof setTimeout> | null = null;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;

    const cleanupHydration = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (applyTimer) {
        clearTimeout(applyTimer);
        applyTimer = null;
      }
      if (stopTimer) {
        clearTimeout(stopTimer);
        stopTimer = null;
      }
    };

    const hydrateFromHash = () => {
      cleanupHydration();
      const payload = parseSharedStateFromHash(tool.slug);
      if (!payload || !containerRef.current) return;

      const scheduleApply = () => {
        if (applyTimer) clearTimeout(applyTimer);
        // Short 60ms delay ensures the mounted engine's own initial effects finish first
        applyTimer = setTimeout(() => {
          if (!containerRef.current) return;
          isHydratingRef.current = true;
          applySharedStateToWorkspace(containerRef.current, payload);
          setSharedBanner(
            `Loaded ${payload.controls.length} shared field(s) locally from URL hash — 0 bytes sent to server.`
          );
          setTimeout(() => {
            isHydratingRef.current = false;
          }, 400);
        }, 60);
      };

      // If inputs are already mounted (cached chunk or hashchange), apply right away
      const initialInputs = containerRef.current.querySelectorAll(
        'input, textarea, select'
      ).length;
      if (initialInputs > 0) {
        scheduleApply();
        return;
      }

      // Wait deterministically for the lazy next/dynamic engine chunk to mount
      observer = new MutationObserver(() => {
        if (!containerRef.current) return;
        const mountedInputs = containerRef.current.querySelectorAll(
          'input, textarea, select'
        ).length;
        if (mountedInputs > 0) {
          if (observer) {
            observer.disconnect();
            observer = null;
          }
          scheduleApply();
        }
      });

      observer.observe(containerRef.current, { childList: true, subtree: true });
      stopTimer = setTimeout(cleanupHydration, 15000);
    };

    hydrateFromHash();
    window.addEventListener('hashchange', hydrateFromHash);

    return () => {
      window.removeEventListener('hashchange', hydrateFromHash);
      cleanupHydration();
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
    };
  }, [tool.slug]);

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isHydratingRef.current) return;

    const target = e.target as HTMLElement | null;
    if (!target) return;

    if (target.closest('input, textarea, select')) return;

    const actionEl = target.closest('button, a[download]') as HTMLElement | null;
    if (!actionEl) return;
    if ((actionEl as HTMLButtonElement).disabled) return;

    const isExplicitOptIn = actionEl.getAttribute('data-run-action') === 'true';
    const isDownloadLink = actionEl.tagName === 'A' && actionEl.hasAttribute('download');
    const label = (actionEl.textContent || actionEl.getAttribute('aria-label') || '').trim();
    const isRunButton =
      isExplicitOptIn ||
      isDownloadLink ||
      SUBMIT_ACTION_REGEX.test(label) ||
      COPY_ACTION_REGEX.test(label);

    if (!isRunButton) return;

    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    const now = Date.now();
    if (now - lastRunAtRef.current >= 2000) {
      lastRunAtRef.current = now;
      recordToolEvent(tool.slug, 'uses');
    }
  };

  const handleChangeCapture = (e: React.FormEvent<HTMLDivElement>) => {
    if (isHydratingRef.current) return;

    const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
    if (!target) return;

    if (hasExplicitSubmitButton(containerRef.current)) return;

    const isFileInput =
      target.tagName === 'INPUT' && (target as HTMLInputElement).type === 'file';

    if (isFileInput) {
      const now = Date.now();
      if (now - lastRunAtRef.current >= 2000) {
        lastRunAtRef.current = now;
        recordToolEvent(tool.slug, 'uses');
      }
      return;
    }

    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      idleTimerRef.current = null;
      const now = Date.now();
      if (now - lastRunAtRef.current >= 30000) {
        lastRunAtRef.current = now;
        recordToolEvent(tool.slug, 'uses');
      }
    }, 2000);
  };

  const renderEngine = () => {
    const CustomTool = CUSTOM_TOOL_LOADERS[tool.slug];
    if (CustomTool) {
      return <CustomTool key={tool.slug} slug={tool.slug} />;
    }

    switch (tool.category) {
      case 'Image, Media & Graphics':
        return tool.id <= 10 ? (
          <ImageMediaToolsA key={tool.slug} slug={tool.slug} />
        ) : (
          <ImageMediaToolsB key={tool.slug} slug={tool.slug} />
        );

      case 'PDF & Document Processing':
        return tool.id <= 28 ? (
          <PdfToolsA key={tool.slug} slug={tool.slug} />
        ) : (
          <PdfToolsB key={tool.slug} slug={tool.slug} />
        );

      case 'Developer, API & Code':
        return tool.id <= 48 ? (
          <DevCodeToolsA key={tool.slug} slug={tool.slug} />
        ) : (
          <DevCodeToolsB key={tool.slug} slug={tool.slug} />
        );

      case 'Cryptography & Security':
        return <CryptoSecurityTools key={tool.slug} slug={tool.slug} />;

      case 'Financial & Calculators':
        return <FinancialTools key={tool.slug} slug={tool.slug} />;

      case 'Text, Writing & SEO':
        return <TextSeoTools key={tool.slug} slug={tool.slug} />;
    }
  };

  return (
    <div className="space-y-4">
      {sharedBanner && (
        <div className="flex items-center justify-between gap-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-4 py-2.5 text-xs text-emerald-300">
          <span className="inline-flex items-center gap-2">
            <Link2 className="w-3.5 h-3.5 shrink-0" />
            {sharedBanner}
          </span>
          <button
            type="button"
            onClick={() => setSharedBanner(null)}
            className="text-emerald-400/70 hover:text-emerald-200"
            aria-label="Dismiss banner"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div
        id={WORKSPACE_DOM_ID}
        ref={containerRef}
        onClickCapture={handleClickCapture}
        onChangeCapture={handleChangeCapture}
      >
        {renderEngine()}
      </div>
    </div>
  );
}