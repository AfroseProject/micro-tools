'use client';

import { useState, useMemo } from 'react';
import type { TextTransformToolSpec } from '@/config/tools';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { downloadBlob } from '@/lib/browser/download-blob';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { AlertTriangle, Check, Copy, Download, Plus, RotateCcw } from 'lucide-react';

type CitationStyle = 'APA 7' | 'MLA 9' | 'Chicago' | 'BibTeX';

const EXT_MIME: Record<NonNullable<TextTransformToolSpec['downloadExt']>, string> = {
  txt: 'text/plain;charset=utf-8',
  md: 'text/markdown;charset=utf-8',
  csv: 'text/csv;charset=utf-8',
  json: 'application/json;charset=utf-8',
};

function interpolateTemplate(template: string, values: Record<string, string>): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key) ? values[key] : ''
  );
}

function formatCitation(style: CitationStyle, values: Record<string, string>): string {
  const author = (values.author || 'Author, A.').trim();
  const year = (values.year || '2026').trim();
  const title = (values.title || 'Untitled Document').trim();
  const source = (values.source || values.publisher || 'Publisher').trim();
  const url = (values.url || '').trim();

  switch (style) {
    case 'APA 7':
      return `${author} (${year}). ${title}. ${source}.${url ? ` ${url}` : ''}`;
    case 'MLA 9':
      return `${author}. "${title}." ${source}, ${year}.${url ? ` ${url}.` : ''}`;
    case 'Chicago':
      return `${author}. "${title}." ${source} (${year}).${url ? ` ${url}.` : ''}`;
    case 'BibTeX': {
      const key = `${author.split(/[\s,]+/)[0]?.toLowerCase() || 'ref'}${year}`.replace(
        /[^a-z0-9]/g,
        ''
      );
      return [
        `@misc{${key},`,
        `  author = {${author}},`,
        `  title  = {${title}},`,
        `  year   = {${year}},`,
        `  howpublished = {${source}},`,
        ...(url ? [`  url    = {${url}},`] : []),
        `}`,
      ].join('\n');
    }
  }
}

export default function TextTransformEngine({
  slug,
  spec,
}: {
  slug: string;
  spec: TextTransformToolSpec;
}) {
  const initialFields = useMemo(() => {
    const init: Record<string, string> = {};
    for (const f of spec.fields ?? []) {
      init[f.key] = f.defaultValue ?? '';
    }
    return init;
  }, [spec.fields]);

  const [fieldValues, setFieldValues] = useState<Record<string, string>>(initialFields);
  const [citationStyle, setCitationStyle] = useState<CitationStyle>('APA 7');
  const [lineInput, setLineInput] = useState(
    spec.template || spec.fields?.[0]?.defaultValue || ''
  );
  const [checklistItems, setChecklistItems] = useState<Array<{ text: string; done: boolean }>>(() => {
    if (spec.mode !== 'checklist') return [];
    const seedLines = (spec.template || '')
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*[\]\sx]+/i, '').trim())
      .filter(Boolean);
    if (seedLines.length > 0) {
      return seedLines.map((text) => ({ text, done: false }));
    }
    return (spec.fields ?? []).map((f) => ({
      text: f.defaultValue || f.label,
      done: false,
    }));
  });
  const [newCheckItem, setNewCheckItem] = useState('');
  const [copied, setCopied] = useState(false);

  const outputText = useMemo(() => {
    if (spec.mode === 'template') {
      if (spec.template) return interpolateTemplate(spec.template, fieldValues);
      return (spec.fields ?? [])
        .map((f) => `${f.label}: ${fieldValues[f.key] ?? ''}`)
        .join('\n');
    }
    if (spec.mode === 'citation') {
      if (spec.template && citationStyle === 'APA 7') {
        return interpolateTemplate(spec.template, fieldValues);
      }
      return formatCitation(citationStyle, fieldValues);
    }
    if (spec.mode === 'checklist') {
      return checklistItems
        .map((item) => `- [${item.done ? 'x' : ' '}] ${item.text}`)
        .join('\n');
    }
    return lineInput;
  }, [spec, fieldValues, citationStyle, checklistItems, lineInput]);

  const applyLineOp = (op: 'sort-asc' | 'sort-desc' | 'dedupe' | 'trim' | 'no-blank' | 'number' | 'reverse') => {
    const lines = lineInput.split(/\r?\n/);
    let next: string[];
    switch (op) {
      case 'sort-asc':
        next = [...lines].sort((a, b) => a.localeCompare(b));
        break;
      case 'sort-desc':
        next = [...lines].sort((a, b) => b.localeCompare(a));
        break;
      case 'dedupe':
        next = Array.from(new Set(lines));
        break;
      case 'trim':
        next = lines.map((l) => l.trim());
        break;
      case 'no-blank':
        next = lines.filter((l) => l.trim().length > 0);
        break;
      case 'number':
        next = lines.map((l, idx) => `${idx + 1}. ${l}`);
        break;
      case 'reverse':
        next = [...lines].reverse();
        break;
    }
    setLineInput(next.join('\n'));
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(outputText);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleDownload = () => {
    const ext = spec.downloadExt ?? 'txt';
    const filename = spec.downloadFilename || `${slug}-output.${ext}`;
    downloadBlob(new Blob([outputText], { type: EXT_MIME[ext] }), filename);
  };

  const completedCount = checklistItems.filter((i) => i.done).length;

  return (
    <div className="space-y-5">
      {spec.disclaimer && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{spec.disclaimer}</span>
        </div>
      )}

      {/* Mode-specific Controls */}
      {(spec.mode === 'template' || spec.mode === 'citation') && (
        <div className="space-y-4">
          {spec.mode === 'citation' && (
            <div className="flex flex-wrap items-center gap-1.5">
              {(['APA 7', 'MLA 9', 'Chicago', 'BibTeX'] as const).map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => setCitationStyle(style)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition ${
                    citationStyle === style
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-surface-subtle text-muted-foreground border-border hover:text-foreground'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(spec.fields ?? []).map((f) => (
              <div key={f.key} className={f.multiline ? 'sm:col-span-2 space-y-1.5' : 'space-y-1.5'}>
                <label
                  htmlFor={`qt-text-${f.key}`}
                  className="block text-xs font-medium text-muted-foreground"
                >
                  {f.label}
                </label>
                {f.options && f.options.length > 0 ? (
                  <Select
                    id={`qt-text-${f.key}`}
                    data-state-key={f.key}
                    value={fieldValues[f.key] ?? ''}
                    onChange={(e) =>
                      setFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                    }
                  >
                    {f.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </Select>
                ) : f.multiline ? (
                  <Textarea
                    id={`qt-text-${f.key}`}
                    data-state-key={f.key}
                    rows={4}
                    placeholder={f.placeholder}
                    value={fieldValues[f.key] ?? ''}
                    onChange={(e) =>
                      setFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                    }
                  />
                ) : (
                  <Input
                    id={`qt-text-${f.key}`}
                    data-state-key={f.key}
                    placeholder={f.placeholder}
                    value={fieldValues[f.key] ?? ''}
                    onChange={(e) =>
                      setFieldValues((prev) => ({ ...prev, [f.key]: e.target.value }))
                    }
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {spec.mode === 'line-ops' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <Button variant="secondary" size="sm" onClick={() => applyLineOp('sort-asc')}>
              Sort A–Z
            </Button>
            <Button variant="secondary" size="sm" onClick={() => applyLineOp('sort-desc')}>
              Sort Z–A
            </Button>
            <Button variant="secondary" size="sm" onClick={() => applyLineOp('dedupe')}>
              Remove Duplicates
            </Button>
            <Button variant="secondary" size="sm" onClick={() => applyLineOp('trim')}>
              Trim Lines
            </Button>
            <Button variant="secondary" size="sm" onClick={() => applyLineOp('no-blank')}>
              Remove Blanks
            </Button>
            <Button variant="secondary" size="sm" onClick={() => applyLineOp('number')}>
              Number Lines
            </Button>
            <Button variant="secondary" size="sm" onClick={() => applyLineOp('reverse')}>
              Reverse
            </Button>
          </div>
          <Textarea
            data-state-key="lineInput"
            rows={10}
            value={lineInput}
            onChange={(e) => setLineInput(e.target.value)}
            placeholder="Enter or paste lines here..."
            className="font-mono text-xs"
          />
        </div>
      )}

      {spec.mode === 'checklist' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div
              data-share-metric="true"
              className="p-3.5 rounded-xl border bg-indigo-500/10 border-indigo-500/35"
            >
              <div className="text-xs text-muted-foreground">Completed</div>
              <div className="text-lg font-bold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                {completedCount} / {checklistItems.length}
              </div>
            </div>
            <div
              data-share-metric="true"
              className="p-3.5 rounded-xl border bg-surface-subtle border-border"
            >
              <div className="text-xs text-muted-foreground">Progress</div>
              <div className="text-lg font-bold font-mono tabular-nums text-foreground">
                {checklistItems.length > 0
                  ? `${Math.round((completedCount / checklistItems.length) * 100)}%`
                  : '0%'}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {checklistItems.map((item, idx) => (
              <label
                key={`${item.text}-${idx}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-xs cursor-pointer hover:border-border-strong transition"
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setChecklistItems((prev) =>
                      prev.map((it, i) => (i === idx ? { ...it, done: !it.done } : it))
                    )
                  }
                  className="accent-indigo-600"
                />
                <span className={item.done ? 'line-through text-muted-foreground' : 'text-foreground'}>
                  {item.text}
                </span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Input
              value={newCheckItem}
              onChange={(e) => setNewCheckItem(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && newCheckItem.trim()) {
                  e.preventDefault();
                  setChecklistItems((prev) => [...prev, { text: newCheckItem.trim(), done: false }]);
                  setNewCheckItem('');
                }
              }}
              placeholder="Add custom checklist item..."
            />
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                if (!newCheckItem.trim()) return;
                setChecklistItems((prev) => [...prev, { text: newCheckItem.trim(), done: false }]);
                setNewCheckItem('');
              }}
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add
            </Button>
          </div>
        </div>
      )}

      {/* Live Output Preview */}
      {spec.mode !== 'line-ops' && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-muted-foreground">Formatted Output Preview</span>
            <Badge variant="default" className="font-mono text-[10px]">
              {outputText.length} chars
            </Badge>
          </div>
          <Textarea
            readOnly
            rows={8}
            value={outputText}
            className="font-mono text-xs bg-surface-subtle"
          />
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/80">
        <Button variant="primary" size="sm" onClick={handleCopy}>
          {copied ? (
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {copied ? 'Copied' : 'Copy Output'}
        </Button>
        <Button variant="outline" size="sm" onClick={handleDownload}>
          <Download className="w-3.5 h-3.5" aria-hidden="true" />
          Download .{spec.downloadExt ?? 'txt'}
        </Button>
        {(spec.mode === 'template' || spec.mode === 'citation') && (
          <Button variant="ghost" size="sm" onClick={() => setFieldValues(initialFields)}>
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}
