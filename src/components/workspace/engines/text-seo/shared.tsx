'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { downloadBlob } from '@/lib/browser/download-blob';

export const DUMMY_SENTENCES = [
  'Modern browser engines execute complex text and media workloads locally without remote round trips.',
  'Design systems stay consistent when typography, spacing, and color tokens share a predictable rhythm.',
  'Lightweight utilities reduce context switching by keeping everyday conversions one click away.',
  'Clear information hierarchy helps readers scan technical documentation and product pages quickly.',
  'Clean URLs, descriptive metadata, and structured sitemaps improve discoverability across search engines.',
  'Client-side processing protects private drafts, contact lists, and internal records from third-party logging.',
  'Modular interfaces adapt cleanly across desktop monitors, tablets, and compact mobile viewports.',
  'Fast feedback loops encourage experimentation and simplify routine publishing workflows.',
];

export function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function downloadFile(content: string, filename: string, mime: string) {
  downloadBlob(new Blob([content], { type: mime }), filename);
}

export function useCopyFlag() {
  const [copied, setCopied] = useState(false);
  const copyText = async (val: string) => {
    if (!val) return;
    const ok = await copyToClipboard(val);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };
  return { copied, copyText };
}

export function Metric({ label, value }: { label: string; value: number | string }) {
  return (
    <div
      data-share-metric="true"
      className="bg-surface-subtle border border-border/90 rounded-xl p-3.5 text-center"
    >
      <div className="text-lg font-bold font-mono tabular-nums text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground mt-0.5">{label}</div>
    </div>
  );
}

export function CopyBtn({ copied, onClick }: { copied: boolean; onClick: () => void }) {
  return (
    <Button variant="outline" size="sm" onClick={onClick}>
      {copied ? (
        <Check className="w-3.5 h-3.5 text-emerald-400" />
      ) : (
        <Copy className="w-3.5 h-3.5" />
      )}
      {copied ? 'Copied' : 'Copy'}
    </Button>
  );
}