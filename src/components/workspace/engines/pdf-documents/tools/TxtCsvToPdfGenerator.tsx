'use client';

import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import Papa from 'papaparse';
import { Download } from 'lucide-react';
import { downloadBytes, sanitizeWinAnsi } from '@/lib/pdf/pdf-helpers';
import { Feedback } from '../shared';

// #31 TXT / CSV to PDF Generator
export default function TxtCsvToPdfGenerator() {
  const [txtMode, setTxtMode] = useState<'txt' | 'csv'>('csv');
  const [txtBody, setTxtBody] = useState(
    'Item,Category,Status,Owner\nPDF Merger,Document,Live,Core\nJWT Decoder,Developer,Live,Core\nQR Generator,SEO,Live,Core'
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const generateTextPdf = async () => {
    if (!txtBody.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);

      let page = doc.addPage([595.28, 841.89]);
      let y = 795;
      const margin = 44;

      const nextPageIfNeeded = () => {
        if (y < 52) {
          page = doc.addPage([595.28, 841.89]);
          y = 795;
        }
      };

      if (txtMode === 'csv') {
        const parsed = Papa.parse<string[]>(txtBody.trim(), { skipEmptyLines: true });
        const rows = parsed.data;
        const colCount = Math.max(1, rows[0]?.length || 1);
        const colW = (595.28 - margin * 2) / colCount;

        rows.forEach((row, rIdx) => {
          nextPageIfNeeded();
          if (rIdx === 0) {
            page.drawRectangle({
              x: margin,
              y: y - 4,
              width: 595.28 - margin * 2,
              height: 20,
              color: rgb(0.92, 0.93, 0.97),
            });
          }
          row.forEach((cell, cIdx) => {
            const safe = sanitizeWinAnsi(String(cell || '')).slice(0, 28);
            page.drawText(safe, {
              x: margin + cIdx * colW + 4,
              y: y + 2,
              size: rIdx === 0 ? 10 : 9.5,
              font: rIdx === 0 ? bold : font,
              color: rgb(0.1, 0.12, 0.18),
            });
          });
          y -= 20;
        });
      } else {
        const lines = txtBody.split('\n');
        for (const rawLine of lines) {
          const safe = sanitizeWinAnsi(rawLine);
          const chunks = safe.match(/.{1,88}/g) || [''];
          for (const chunk of chunks) {
            nextPageIfNeeded();
            page.drawText(chunk, {
              x: margin,
              y,
              size: 10.5,
              font,
              color: rgb(0.1, 0.12, 0.18),
            });
            y -= 16;
          }
        }
      }

      downloadBytes(await doc.save(), `converted-${txtMode}.pdf`, 'application/pdf');
      setStatus(`Exported ${txtMode.toUpperCase()} content to PDF.`);
    } catch {
      setError('Could not generate PDF from input.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setTxtMode('csv')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            txtMode === 'csv'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          CSV Table Mode
        </button>
        <button
          onClick={() => setTxtMode('txt')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            txtMode === 'txt'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Plain Text Mode
        </button>
      </div>

      <textarea
        rows={9}
        value={txtBody}
        onChange={(e) => setTxtBody(e.target.value)}
        className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
      />

      <Feedback error={error} status={status} />

      <button
        onClick={generateTextPdf}
        disabled={busy || !txtBody.trim()}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
      >
        <Download className="w-4 h-4" /> Generate &amp; Download PDF
      </button>
    </div>
  );
}
