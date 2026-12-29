'use client';

import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Download } from 'lucide-react';
import { downloadBytes, sanitizeWinAnsi } from '@/lib/pdf/pdf-helpers';
import { Feedback } from '../shared';

// #29 PDF Metadata Editor
export default function PdfMetadataEditor() {
  const [metaFile, setMetaFile] = useState<File | null>(null);
  const [metaTitle, setMetaTitle] = useState('');
  const [metaAuthor, setMetaAuthor] = useState('');
  const [metaSubject, setMetaSubject] = useState('');
  const [metaKeywords, setMetaKeywords] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const loadMetaPdf = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setStatus(null);
    try {
      const doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
      setMetaFile(file);
      setMetaTitle(doc.getTitle() || '');
      setMetaAuthor(doc.getAuthor() || '');
      setMetaSubject(doc.getSubject() || '');
      setMetaKeywords(doc.getKeywords() || '');
    } catch {
      setError('Could not load PDF metadata.');
    }
  };

  const saveMetadata = async () => {
    if (!metaFile) return;
    setBusy(true);
    try {
      const doc = await PDFDocument.load(await metaFile.arrayBuffer(), {
        ignoreEncryption: true,
      });
      doc.setTitle(sanitizeWinAnsi(metaTitle));
      doc.setAuthor(sanitizeWinAnsi(metaAuthor));
      doc.setSubject(sanitizeWinAnsi(metaSubject));
      doc.setKeywords(
        metaKeywords
          .split(',')
          .map((k) => sanitizeWinAnsi(k.trim()))
          .filter(Boolean)
      );
      downloadBytes(await doc.save(), `updated-${metaFile.name}`, 'application/pdf');
      setStatus('Updated PDF metadata and exported file.');
    } catch {
      setError('Failed to save PDF metadata.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <label className="flex flex-col items-center justify-center border-2 border-dashed border-border hover:border-indigo-500/60 rounded-2xl p-8 cursor-pointer bg-surface-subtle/60">
        <Upload className="w-6 h-6 text-indigo-400 mb-2" />
        <span className="text-sm font-semibold text-foreground">
          {metaFile ? metaFile.name : 'Upload PDF to Inspect & Edit Metadata'}
        </span>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => loadMetaPdf(e.target.files?.[0])}
          className="hidden"
        />
      </label>

      <div className="grid sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">Document Title</label>
          <input
            value={metaTitle}
            onChange={(e) => setMetaTitle(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Author</label>
          <input
            value={metaAuthor}
            onChange={(e) => setMetaAuthor(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Subject</label>
          <input
            value={metaSubject}
            onChange={(e) => setMetaSubject(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Keywords (comma-separated)</label>
          <input
            value={metaKeywords}
            onChange={(e) => setMetaKeywords(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
      </div>

      <Feedback error={error} status={status} />

      <button
        onClick={saveMetadata}
        disabled={busy || !metaFile}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-xs font-semibold text-white"
      >
        <Download className="w-4 h-4" /> Save Metadata &amp; Download PDF
      </button>
    </div>
  );
}
