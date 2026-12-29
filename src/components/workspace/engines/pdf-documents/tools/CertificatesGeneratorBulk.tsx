'use client';

import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import Papa from 'papaparse';
import JSZip from 'jszip';
import { Download, Loader2 } from 'lucide-react';
import { downloadBlob, sanitizeWinAnsi } from '@/lib/pdf/pdf-helpers';
import { Feedback } from '../shared';

// #35 Certificates Generator in Bulk
export default function CertificatesGeneratorBulk() {
  const [certTitle, setCertTitle] = useState('Certificate of Completion');
  const [certSubtitle, setCertSubtitle] = useState('This certifies that');
  const [certIssuer, setCertIssuer] = useState('QuickTools Academy');
  const [certCsv, setCertCsv] = useState(
    'Name,Course,Date\nAisha Rahman,Full-Stack Next.js Mastery,November 2026\nDavid Chen,Cloud Security Foundations,November 2026\nPriya Nair,Technical SEO Engineering,November 2026'
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const generateBulkCerts = async () => {
    setBusy(true);
    setError(null);
    try {
      const parsed = Papa.parse<Record<string, string>>(certCsv.trim(), {
        header: true,
        skipEmptyLines: true,
      });
      if (parsed.data.length === 0) {
        setError('Provide at least one recipient row in CSV format (Name,Course,Date).');
        return;
      }

      const zip = new JSZip();
      for (let idx = 0; idx < parsed.data.length; idx++) {
        const row = parsed.data[idx];
        const recipient = sanitizeWinAnsi(row.Name || row.name || `Recipient ${idx + 1}`);
        const course = sanitizeWinAnsi(row.Course || row.course || 'Program Completion');
        const dateVal = sanitizeWinAnsi(
          row.Date || row.date || new Date().toISOString().split('T')[0]
        );

        const doc = await PDFDocument.create();
        const page = doc.addPage([841.89, 595.28]);
        const serif = await doc.embedFont(StandardFonts.TimesRomanBold);
        const regular = await doc.embedFont(StandardFonts.Helvetica);
        const bold = await doc.embedFont(StandardFonts.HelveticaBold);

        page.drawRectangle({
          x: 28,
          y: 28,
          width: 785.89,
          height: 539.28,
          borderColor: rgb(0.24, 0.28, 0.62),
          borderWidth: 4,
        });
        page.drawRectangle({
          x: 40,
          y: 40,
          width: 761.89,
          height: 515.28,
          borderColor: rgb(0.75, 0.62, 0.28),
          borderWidth: 1.5,
        });

        const drawCentered = (
          txt: string,
          yPos: number,
          size: number,
          f = regular,
          col = rgb(0.1, 0.12, 0.2)
        ) => {
          const safe = sanitizeWinAnsi(txt);
          const w = f.widthOfTextAtSize(safe, size);
          page.drawText(safe, { x: (841.89 - w) / 2, y: yPos, size, font: f, color: col });
        };

        drawCentered(certTitle.toUpperCase(), 455, 30, serif, rgb(0.18, 0.22, 0.52));
        drawCentered(certSubtitle, 405, 14, regular, rgb(0.35, 0.38, 0.45));
        drawCentered(recipient, 330, 36, serif, rgb(0.08, 0.1, 0.16));
        drawCentered(`has successfully completed ${course}`, 265, 16, bold, rgb(0.2, 0.24, 0.32));
        drawCentered(`Issued by ${certIssuer} • ${dateVal}`, 140, 12, regular, rgb(0.4, 0.44, 0.5));

        const safeFile = recipient.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        zip.file(`certificate-${safeFile || idx + 1}.pdf`, await doc.save());
      }

      const blob = await zip.generateAsync({ type: 'blob' });
      downloadBlob(blob, 'bulk-certificates.zip');
      setStatus(`Generated ${parsed.data.length} PDF certificates inside bulk-certificates.zip.`);
    } catch {
      setError('Failed to generate bulk certificates.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">Certificate Title</label>
          <input
            value={certTitle}
            onChange={(e) => setCertTitle(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Subtitle</label>
          <input
            value={certSubtitle}
            onChange={(e) => setCertSubtitle(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Issuer Organization</label>
          <input
            value={certIssuer}
            onChange={(e) => setCertIssuer(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs text-muted-foreground mb-1.5">
          Recipients CSV (Columns: Name, Course, Date)
        </label>
        <textarea
          rows={6}
          value={certCsv}
          onChange={(e) => setCertCsv(e.target.value)}
          className="w-full bg-surface-subtle border border-border rounded-2xl p-4 text-xs font-mono text-foreground"
        />
      </div>

      <Feedback error={error} status={status} />

      <button
        onClick={generateBulkCerts}
        disabled={busy}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
        Generate Bulk Certificates (.zip)
      </button>
    </div>
  );
}
