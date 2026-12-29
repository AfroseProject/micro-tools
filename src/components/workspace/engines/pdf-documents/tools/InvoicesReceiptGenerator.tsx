'use client';

import { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Plus, Trash2 } from 'lucide-react';
import { downloadBytes, sanitizeWinAnsi } from '@/lib/pdf/pdf-helpers';
import { Feedback } from '../shared';

interface InvoiceItem {
  id: string;
  desc: string;
  qty: number;
  rate: number;
}

// #34 Invoices / Receipt Generator
export default function InvoicesReceiptGenerator() {
  const [invFrom, setInvFrom] = useState('Acme Digital Studio\n123 Market St, Suite 400');
  const [invTo, setInvTo] = useState('Client Corp LLC\n456 Business Ave');
  const [invNumber, setInvNumber] = useState('INV-2026-001');
  const [invDate, setInvDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [invCurrency, setInvCurrency] = useState('$');
  const [invTaxRate, setInvTaxRate] = useState(10);
  const [invItems, setInvItems] = useState<InvoiceItem[]>([
    { id: '1', desc: 'Frontend Architecture & UI Engineering', qty: 1, rate: 1500 },
    { id: '2', desc: 'SEO & Performance Optimization', qty: 2, rate: 350 },
  ]);
  const [busy, setBusy] = useState(false);
  const [error] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const subtotal = invItems.reduce((sum, item) => sum + item.qty * item.rate, 0);
  const tax = subtotal * (invTaxRate / 100);
  const total = subtotal + tax;

  const exportInvoicePdf = async () => {
    setBusy(true);
    try {
      const doc = await PDFDocument.create();
      const font = await doc.embedFont(StandardFonts.Helvetica);
      const bold = await doc.embedFont(StandardFonts.HelveticaBold);
      const page = doc.addPage([595.28, 841.89]);
      const cur = sanitizeWinAnsi(invCurrency);

      page.drawRectangle({ x: 0, y: 745, width: 595.28, height: 97, color: rgb(0.11, 0.14, 0.28) });
      page.drawText('INVOICE', { x: 48, y: 790, size: 26, font: bold, color: rgb(1, 1, 1) });
      page.drawText(sanitizeWinAnsi(`#${invNumber}`), {
        x: 420,
        y: 798,
        size: 12,
        font: bold,
        color: rgb(0.82, 0.86, 1),
      });
      page.drawText(sanitizeWinAnsi(`Date: ${invDate}`), {
        x: 420,
        y: 778,
        size: 10,
        font,
        color: rgb(0.82, 0.86, 1),
      });

      page.drawText('FROM', { x: 48, y: 710, size: 9, font: bold, color: rgb(0.4, 0.45, 0.55) });
      invFrom.split('\n').forEach((line, i) => {
        page.drawText(sanitizeWinAnsi(line), {
          x: 48,
          y: 694 - i * 15,
          size: 10.5,
          font: i === 0 ? bold : font,
          color: rgb(0.1, 0.12, 0.18),
        });
      });

      page.drawText('BILL TO', { x: 320, y: 710, size: 9, font: bold, color: rgb(0.4, 0.45, 0.55) });
      invTo.split('\n').forEach((line, i) => {
        page.drawText(sanitizeWinAnsi(line), {
          x: 320,
          y: 694 - i * 15,
          size: 10.5,
          font: i === 0 ? bold : font,
          color: rgb(0.1, 0.12, 0.18),
        });
      });

      let y = 615;
      page.drawRectangle({ x: 48, y: y - 6, width: 499, height: 24, color: rgb(0.94, 0.95, 0.98) });
      page.drawText('Description', { x: 56, y: y + 2, size: 10, font: bold, color: rgb(0.15, 0.18, 0.28) });
      page.drawText('Qty', { x: 350, y: y + 2, size: 10, font: bold, color: rgb(0.15, 0.18, 0.28) });
      page.drawText('Rate', { x: 405, y: y + 2, size: 10, font: bold, color: rgb(0.15, 0.18, 0.28) });
      page.drawText('Amount', { x: 475, y: y + 2, size: 10, font: bold, color: rgb(0.15, 0.18, 0.28) });

      y -= 28;
      invItems.forEach((item) => {
        const lineAmt = item.qty * item.rate;
        page.drawText(sanitizeWinAnsi(item.desc).slice(0, 48), {
          x: 56,
          y,
          size: 10,
          font,
          color: rgb(0.12, 0.14, 0.2),
        });
        page.drawText(String(item.qty), { x: 350, y, size: 10, font, color: rgb(0.12, 0.14, 0.2) });
        page.drawText(`${cur}${item.rate.toFixed(2)}`, {
          x: 405,
          y,
          size: 10,
          font,
          color: rgb(0.12, 0.14, 0.2),
        });
        page.drawText(`${cur}${lineAmt.toFixed(2)}`, {
          x: 475,
          y,
          size: 10,
          font: bold,
          color: rgb(0.12, 0.14, 0.2),
        });
        y -= 22;
      });

      y -= 16;
      page.drawText(`Subtotal: ${cur}${subtotal.toFixed(2)}`, {
        x: 395,
        y,
        size: 10.5,
        font,
        color: rgb(0.25, 0.28, 0.35),
      });
      y -= 18;
      page.drawText(`Tax (${invTaxRate}%): ${cur}${tax.toFixed(2)}`, {
        x: 395,
        y,
        size: 10.5,
        font,
        color: rgb(0.25, 0.28, 0.35),
      });
      y -= 24;
      page.drawText(`TOTAL: ${cur}${total.toFixed(2)}`, {
        x: 395,
        y,
        size: 14,
        font: bold,
        color: rgb(0.18, 0.24, 0.65),
      });

      downloadBytes(await doc.save(), `${invNumber || 'invoice'}.pdf`, 'application/pdf');
      setStatus('Invoice PDF downloaded.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid sm:grid-cols-2 gap-4 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">From (Your Business)</label>
          <textarea
            rows={3}
            value={invFrom}
            onChange={(e) => setInvFrom(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl p-3 text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Bill To (Client)</label>
          <textarea
            rows={3}
            value={invTo}
            onChange={(e) => setInvTo(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl p-3 text-foreground"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-4 gap-3 text-xs">
        <div>
          <label className="block text-muted-foreground mb-1">Invoice #</label>
          <input
            value={invNumber}
            onChange={(e) => setInvNumber(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground font-mono"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Date</label>
          <input
            type="date"
            value={invDate}
            onChange={(e) => setInvDate(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Currency Symbol</label>
          <input
            value={invCurrency}
            onChange={(e) => setInvCurrency(e.target.value)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
          />
        </div>
        <div>
          <label className="block text-muted-foreground mb-1">Tax (%)</label>
          <input
            type="number"
            value={invTaxRate}
            onChange={(e) => setInvTaxRate(Number(e.target.value) || 0)}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground font-mono"
          />
        </div>
      </div>

      <div className="space-y-2">
        {invItems.map((item) => (
          <div key={item.id} className="grid grid-cols-12 gap-2 items-center text-xs">
            <input
              value={item.desc}
              onChange={(e) =>
                setInvItems(
                  invItems.map((x) => (x.id === item.id ? { ...x, desc: e.target.value } : x))
                )
              }
              placeholder="Line item description"
              className="col-span-6 bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
            />
            <input
              type="number"
              min={1}
              value={item.qty}
              onChange={(e) =>
                setInvItems(
                  invItems.map((x) =>
                    x.id === item.id ? { ...x, qty: Number(e.target.value) || 0 } : x
                  )
                )
              }
              className="col-span-2 bg-surface-subtle border border-border rounded-xl px-2.5 py-2 text-foreground font-mono"
            />
            <input
              type="number"
              min={0}
              value={item.rate}
              onChange={(e) =>
                setInvItems(
                  invItems.map((x) =>
                    x.id === item.id ? { ...x, rate: Number(e.target.value) || 0 } : x
                  )
                )
              }
              className="col-span-3 bg-surface-subtle border border-border rounded-xl px-2.5 py-2 text-foreground font-mono"
            />
            <button
              onClick={() => setInvItems(invItems.filter((x) => x.id !== item.id))}
              className="col-span-1 text-muted-foreground hover:text-rose-400 flex justify-center"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
        <button
          onClick={() =>
            setInvItems([...invItems, { id: crypto.randomUUID(), desc: '', qty: 1, rate: 0 }])
          }
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-subtle border border-border-strong text-xs font-semibold text-foreground"
        >
          <Plus className="w-3.5 h-3.5" /> Add Line Item
        </button>
        <div className="text-right text-sm font-mono">
          <span className="text-muted-foreground mr-3">Total:</span>
          <span className="text-xl font-black text-emerald-400">
            {invCurrency}
            {total.toFixed(2)}
          </span>
        </div>
      </div>

      <button
        onClick={exportInvoicePdf}
        disabled={busy}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
      >
        <Download className="w-4 h-4" /> Download Invoice PDF
      </button>
      <Feedback error={error} status={status} />
    </div>
  );
}
