'use client';

import { useState, useMemo } from 'react';
import { PDFDocument, StandardFonts, rgb, type PDFFont } from 'pdf-lib';
import type { PdfTemplateToolSpec } from '@/config/tools';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { downloadBytes, sanitizeWinAnsi } from '@/lib/pdf/pdf-helpers';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AlertTriangle, Check, Copy, Download, Loader2, RotateCcw } from 'lucide-react';

function wrapParagraph(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = sanitizeWinAnsi(text);
  const rawLines = safe.split(/\r?\n/);
  const result: string[] = [];

  for (const rawLine of rawLines) {
    if (!rawLine.trim()) {
      result.push('');
      continue;
    }
    const words = rawLine.split(/\s+/);
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) > maxWidth && current) {
        result.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }
    if (current) result.push(current);
  }
  return result;
}

export default function PdfTemplateEngine({
  spec,
}: {
  spec: PdfTemplateToolSpec;
}) {
  const initialValues = useMemo(() => {
    const init: Record<string, string> = {};
    for (const f of spec.fields) {
      init[f.key] = f.defaultValue ?? '';
    }
    return init;
  }, [spec.fields]);

  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const groupedSections = useMemo(() => {
    const groups: Array<{ title: string; fields: PdfTemplateToolSpec['fields'] }> = [];
    const byTitle = new Map<string, PdfTemplateToolSpec['fields']>();
    for (const field of spec.fields) {
      const sec = field.section || 'Document Details';
      const existing = byTitle.get(sec);
      if (existing) {
        existing.push(field);
      } else {
        const list = [field];
        byTitle.set(sec, list);
        groups.push({ title: sec, fields: list });
      }
    }
    return groups;
  }, [spec.fields]);

  const previewText = useMemo(() => {
    const lines = [spec.documentTitle];
    if (spec.subtitle) lines.push(spec.subtitle);
    lines.push('');
    for (const group of groupedSections) {
      lines.push(`[${group.title}]`);
      for (const f of group.fields) {
        lines.push(`${f.label}: ${values[f.key] || '—'}`);
      }
      lines.push('');
    }
    if (spec.footerNote) lines.push(spec.footerNote);
    return lines.join('\n').trim();
  }, [spec, groupedSections, values]);

  const handleGeneratePdf = async () => {
    setBusy(true);
    setError(null);
    setStatus(null);

    try {
      const doc = await PDFDocument.create();
      doc.setTitle(sanitizeWinAnsi(spec.documentTitle));
      doc.setAuthor('QuickTools Vault (Browser-Local)');

      const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);
      const fontRegular = await doc.embedFont(StandardFonts.Helvetica);

      const PAGE_W = 595.28; // A4 width
      const PAGE_H = 841.89; // A4 height
      const MARGIN = 44;
      const CONTENT_W = PAGE_W - MARGIN * 2;

      const navy = rgb(0.06, 0.09, 0.16);
      const indigo = rgb(0.31, 0.27, 0.9);
      const textDark = rgb(0.12, 0.16, 0.24);
      const textMuted = rgb(0.4, 0.46, 0.54);
      const divider = rgb(0.85, 0.88, 0.92);

      let page = doc.addPage([PAGE_W, PAGE_H]);
      // Header bar
      page.drawRectangle({ x: 0, y: PAGE_H - 78, width: PAGE_W, height: 78, color: navy });
      page.drawText(sanitizeWinAnsi(spec.documentTitle), {
        x: MARGIN,
        y: PAGE_H - 40,
        size: 16,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
      if (spec.subtitle) {
        page.drawText(sanitizeWinAnsi(spec.subtitle), {
          x: MARGIN,
          y: PAGE_H - 60,
          size: 9.5,
          font: fontRegular,
          color: rgb(0.78, 0.84, 0.94),
        });
      }

      let y = PAGE_H - 104;

      const ensureSpace = (needed: number) => {
        if (y - needed < 64) {
          page = doc.addPage([PAGE_W, PAGE_H]);
          y = PAGE_H - MARGIN;
        }
      };

      for (const group of groupedSections) {
        ensureSpace(34);
        page.drawText(sanitizeWinAnsi(group.title.toUpperCase()), {
          x: MARGIN,
          y,
          size: 10,
          font: fontBold,
          color: indigo,
        });
        y -= 6;
        page.drawLine({
          start: { x: MARGIN, y },
          end: { x: PAGE_W - MARGIN, y },
          thickness: 0.75,
          color: divider,
        });
        y -= 16;

        for (const field of group.fields) {
          const val = (values[field.key] || '—').trim();
          const wrapped = wrapParagraph(val, fontRegular, 10, CONTENT_W);
          ensureSpace(16 + wrapped.length * 14);

          page.drawText(sanitizeWinAnsi(field.label), {
            x: MARGIN,
            y,
            size: 8.5,
            font: fontBold,
            color: textMuted,
          });
          y -= 13;

          for (const line of wrapped) {
            ensureSpace(16);
            if (line) {
              page.drawText(line, {
                x: MARGIN,
                y,
                size: 10,
                font: fontRegular,
                color: textDark,
              });
            }
            y -= 14;
          }
          y -= 6;
        }
        y -= 8;
      }

      const pages = doc.getPages();
      const footer = sanitizeWinAnsi(
        spec.footerNote || 'Generated 100% locally in browser memory — 0 bytes uploaded'
      );
      pages.forEach((p, idx) => {
        p.drawLine({
          start: { x: MARGIN, y: 42 },
          end: { x: PAGE_W - MARGIN, y: 42 },
          thickness: 0.5,
          color: divider,
        });
        p.drawText(footer.slice(0, 95), {
          x: MARGIN,
          y: 26,
          size: 8,
          font: fontRegular,
          color: textMuted,
        });
        const pageLabel = `Page ${idx + 1} of ${pages.length}`;
        p.drawText(pageLabel, {
          x: PAGE_W - MARGIN - fontRegular.widthOfTextAtSize(pageLabel, 8),
          y: 26,
          size: 8,
          font: fontRegular,
          color: textMuted,
        });
      });

      const bytes = await doc.save();
      const outName = spec.filename.endsWith('.pdf') ? spec.filename : `${spec.filename}.pdf`;
      downloadBytes(bytes, outName, 'application/pdf');
      setStatus(`Generated ${outName} (${pages.length} A4 page${pages.length > 1 ? 's' : ''}) locally.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate PDF.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopySummary = async () => {
    const ok = await copyToClipboard(previewText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="space-y-6">
      {spec.disclaimer && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{spec.disclaimer}</span>
        </div>
      )}

      {/* Sectioned Form Fields */}
      <div className="space-y-5">
        {groupedSections.map((group) => (
          <div key={group.title} className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground border-b border-border/70 pb-1.5">
              {group.title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {group.fields.map((f) => (
                <div
                  key={f.key}
                  className={f.multiline ? 'sm:col-span-2 space-y-1.5' : 'space-y-1.5'}
                >
                  <label
                    htmlFor={`qt-pdf-${f.key}`}
                    className="block text-xs font-medium text-muted-foreground"
                  >
                    {f.label}
                  </label>
                  {f.multiline ? (
                    <Textarea
                      id={`qt-pdf-${f.key}`}
                      data-state-key={f.key}
                      rows={4}
                      placeholder={f.placeholder}
                      value={values[f.key] ?? ''}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                    />
                  ) : (
                    <Input
                      id={`qt-pdf-${f.key}`}
                      data-state-key={f.key}
                      placeholder={f.placeholder}
                      value={values[f.key] ?? ''}
                      onChange={(e) =>
                        setValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                      }
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Live Text Summary Preview */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-muted-foreground">Live Document Preview</span>
          <Badge variant="success">A4 PDF · Local pdf-lib</Badge>
        </div>
        <Textarea
          readOnly
          rows={7}
          value={previewText}
          className="font-mono text-xs bg-surface-subtle"
        />
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}
      {status && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-400">
          {status}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/80">
        <Button
          variant="primary"
          size="md"
          onClick={handleGeneratePdf}
          disabled={busy}
          data-run-action="true"
        >
          {busy ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="w-4 h-4" aria-hidden="true" />
          )}
          Generate &amp; Download A4 PDF
        </Button>
        <Button variant="outline" size="md" onClick={handleCopySummary}>
          {copied ? (
            <Check className="w-4 h-4 text-emerald-500" aria-hidden="true" />
          ) : (
            <Copy className="w-4 h-4" aria-hidden="true" />
          )}
          {copied ? 'Copied Text' : 'Copy Text Summary'}
        </Button>
        <Button variant="ghost" size="md" onClick={() => setValues(initialValues)}>
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          Reset
        </Button>
      </div>
    </div>
  );
}
