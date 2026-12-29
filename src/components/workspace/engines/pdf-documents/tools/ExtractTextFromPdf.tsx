'use client';

import { useState } from 'react';
import { Upload, Download, Copy, Check, Loader2 } from 'lucide-react';
import { copyToClipboard } from '@/lib/browser/copy-to-clipboard';
import { downloadBlob, openSafePdfDocument } from '@/lib/pdf/pdf-helpers';
import { Feedback } from '../shared';

// #33 Extract Text from PDF — Hardened pdfjs-dist@6.5.438 (isEvalSupported: false)
export default function ExtractTextFromPdf() {
  const [extractedText, setExtractedText] = useState('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const copyText = async (val: string) => {
    if (!val) return;
    const ok = await copyToClipboard(val);
    if (!ok) return;
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const extractPdfText = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    setExtractedText('');
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      try {
        const pdf = await openSafePdfDocument(bytes);
        const chunks: string[] = [];
        for (let p = 1; p <= pdf.numPages; p++) {
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          const line = content.items.map((item) => item.str || '').join(' ');
          chunks.push(`--- Page ${p} ---\n${line}`);
        }
        setExtractedText(chunks.join('\n\n'));
        setStatus(`Extracted text from ${pdf.numPages} page(s) locally (isEvalSupported: false).`);
      } catch {
        const rawStr = new TextDecoder('latin1').decode(bytes);
        const literalMatches = rawStr.match(/\(([^()\\]{3,})\)/g) || [];
        const fallback = literalMatches.map((m) => m.slice(1, -1)).join(' ');
        setExtractedText(
          fallback ||
            'No extractable text layer found locally. The PDF may be password-protected, corrupted, or scanned as images.'
        );
      }
    } catch {
      setError('Could not read PDF file.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-indigo-500/60 rounded-2xl p-8 cursor-pointer bg-surface-subtle/60">
        {busy ? (
          <Loader2 className="w-6 h-6 text-indigo-400 animate-spin mb-2" />
        ) : (
          <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        )}
        <span className="text-sm font-semibold text-foreground">
          {busy ? 'Extracting text locally...' : 'Upload PDF to Extract Plain Text'}
        </span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => extractPdfText(e.target.files?.[0])}
          className="hidden"
        />
      </label>

      <Feedback error={error} status={status} />

      {extractedText && (
        <div className="space-y-2">
          <div className="flex justify-end gap-2">
            <button
              onClick={() => copyText(extractedText)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-hover border border-border-strong text-xs font-semibold text-foreground"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
            <button
              onClick={() =>
                downloadBlob(
                  new Blob([extractedText], { type: 'text/plain;charset=utf-8' }),
                  'extracted-text.txt'
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 text-xs font-semibold text-white"
            >
              <Download className="w-3.5 h-3.5" /> Download .txt
            </button>
          </div>
          <textarea
            readOnly
            rows={11}
            value={extractedText}
            className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
          />
        </div>
      )}
    </div>
  );
}
