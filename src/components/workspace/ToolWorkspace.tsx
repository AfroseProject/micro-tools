'use client';

import { useRef, useEffect, useState, useCallback, type ComponentType } from 'react';
import dynamic from 'next/dynamic';
import type { MicroTool } from '@/config/tools';
import { recordToolEvent } from '@/lib/analytics/tool-analytics';
import { consumePendingFile, clearPendingFile } from '@/lib/browser/pending-file-handoff';
import {
  WORKSPACE_DOM_ID,
  parseSharedStateFromHash,
  applySharedStateToWorkspace,
  getSharedFieldCount,
  hasToolStateAdapter,
} from '@/lib/sharing/url-state';
import { Link2, X, FileUp, Check } from 'lucide-react';

function EngineSkeleton() {
  return (
    <div className="space-y-4 animate-pulse py-4">
      <div className="h-10 w-2/3 bg-surface-subtle rounded-xl" />
      <div className="h-36 w-full bg-surface-subtle border border-border rounded-2xl" />
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="h-20 bg-surface-subtle border border-border rounded-2xl" />
        <div className="h-20 bg-surface-subtle border border-border rounded-2xl" />
        <div className="h-20 bg-surface-subtle border border-border rounded-2xl" />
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

const ImageMediaEngine = dynamic(
  () => import('@/components/workspace/engines/image-media/ImageMediaEngine'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const PdfDocumentsEngine = dynamic(
  () => import('@/components/workspace/engines/pdf-documents/PdfDocumentsEngine'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const DeveloperCodeEngine = dynamic(
  () => import('@/components/workspace/engines/developer-code/DeveloperCodeEngine'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const CryptoSecurityTools = dynamic(
  () => import('@/components/workspace/engines/crypto-security/CryptoSecurityEngine'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const FinancialTools = dynamic(
  () => import('@/components/workspace/engines/financial/FinancialEngine'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const TextSeoTools = dynamic(
  () => import('@/components/workspace/engines/text-seo/TextSeoEngine'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);
const DeclarativeEngine = dynamic(
  () => import('@/components/workspace/engines/declarative/DeclarativeEngine'),
  { ssr: false, loading: () => <EngineSkeleton /> }
);

export default function ToolWorkspace({ tool }: { tool: MicroTool }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const lastRunAtRef = useRef<number>(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHydratingRef = useRef<boolean>(false);
  const [sharedBanner, setSharedBanner] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingFileLoaded, setPendingFileLoaded] = useState(false);

  const applyFileToWorkspaceInput = useCallback((file: File): boolean => {
    const container = containerRef.current;
    if (!container || typeof DataTransfer === 'undefined') return false;
    const fileInput = container.querySelector<HTMLInputElement>('input[type="file"]');
    if (!fileInput) return false;
    try {
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    let fileObserver: MutationObserver | null = null;
    let stopTimer: ReturnType<typeof setTimeout> | null = null;

    setPendingFile(null);
    setPendingFileLoaded(false);

    consumePendingFile(tool.slug).then((file) => {
      if (cancelled || !file) return;
      setPendingFile(file);

      const tryAutoApply = () => {
        if (applyFileToWorkspaceInput(file)) {
          setPendingFileLoaded(true);
          if (fileObserver) {
            fileObserver.disconnect();
            fileObserver = null;
          }
          if (stopTimer) {
            clearTimeout(stopTimer);
            stopTimer = null;
          }
          return true;
        }
        return false;
      };

      if (tryAutoApply()) return;

      if (containerRef.current) {
        fileObserver = new MutationObserver(() => {
          tryAutoApply();
        });
        fileObserver.observe(containerRef.current, { childList: true, subtree: true });
        stopTimer = setTimeout(() => {
          if (fileObserver) {
            fileObserver.disconnect();
            fileObserver = null;
          }
        }, 12000);
      }
    });

    return () => {
      cancelled = true;
      if (fileObserver) fileObserver.disconnect();
      if (stopTimer) clearTimeout(stopTimer);
    };
  }, [tool.slug, applyFileToWorkspaceInput]);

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
          const count = getSharedFieldCount(payload);
          setSharedBanner(
            `Loaded ${count} shared field(s) locally from URL hash — 0 bytes sent to server.`
          );
          setTimeout(() => {
            isHydratingRef.current = false;
          }, 400);
        }, 60);
      };

      // If a declarative adapter is already registered or inputs are mounted, apply right away
      const initialInputs = containerRef.current.querySelectorAll(
        'input, textarea, select'
      ).length;
      if (hasToolStateAdapter(tool.slug) || initialInputs > 0) {
        scheduleApply();
        return;
      }

      // Wait deterministically for the lazy next/dynamic tool chunk to mount
      observer = new MutationObserver(() => {
        if (!containerRef.current) return;
        const mountedInputs = containerRef.current.querySelectorAll(
          'input, textarea, select'
        ).length;
        if (hasToolStateAdapter(tool.slug) || mountedInputs > 0) {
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
    if (tool.engineKind && tool.engineKind !== 'custom') {
      return <DeclarativeEngine key={tool.slug} slug={tool.slug} toolName={tool.name} />;
    }

    const CustomTool = CUSTOM_TOOL_LOADERS[tool.slug];
    if (CustomTool) {
      return <CustomTool key={tool.slug} slug={tool.slug} />;
    }

    switch (tool.category) {
      case 'Image, Media & Graphics':
        return <ImageMediaEngine key={tool.slug} slug={tool.slug} />;

      case 'PDF & Document Processing':
        return <PdfDocumentsEngine key={tool.slug} slug={tool.slug} />;

      case 'Developer, API & Code':
        return <DeveloperCodeEngine key={tool.slug} slug={tool.slug} />;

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
      {pendingFile && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-3 bg-indigo-500/10 border border-indigo-500/30 rounded-2xl px-4 py-2.5 text-xs text-indigo-700 dark:text-indigo-300"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            {pendingFileLoaded ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <FileUp className="w-3.5 h-3.5 shrink-0" />
            )}
            <span className="truncate">
              {pendingFileLoaded
                ? `Loaded Dropped File: ${pendingFile.name}`
                : `Dropped File Ready: ${pendingFile.name}`}
            </span>
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (applyFileToWorkspaceInput(pendingFile)) {
                  setPendingFileLoaded(true);
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold cursor-pointer transition"
            >
              <FileUp className="w-3 h-3" />
              {pendingFileLoaded ? 'Reload File' : `Load Dropped File: ${pendingFile.name}`}
            </button>
            <button
              type="button"
              onClick={() => {
                setPendingFile(null);
                setPendingFileLoaded(false);
                void clearPendingFile();
              }}
              className="text-indigo-600/70 hover:text-indigo-900 dark:text-indigo-300/70 dark:hover:text-indigo-100 cursor-pointer"
              aria-label="Dismiss dropped file banner"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {sharedBanner && (
        <div className="flex items-center justify-between gap-3 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          <span className="inline-flex items-center gap-2">
            <Link2 className="w-3.5 h-3.5 shrink-0" />
            {sharedBanner}
          </span>
          <button
            type="button"
            onClick={() => setSharedBanner(null)}
            className="text-emerald-600/70 hover:text-emerald-900 dark:text-emerald-400/70 dark:hover:text-emerald-200 cursor-pointer"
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