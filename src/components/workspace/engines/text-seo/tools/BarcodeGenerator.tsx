'use client';

import { useState, useEffect, useRef } from 'react';
import JsBarcode from 'jsbarcode';
import { Download } from 'lucide-react';
import { downloadFile } from '../shared';

// #100 Barcode Generator
export default function BarcodeGenerator() {
  const [barcodeVal, setBarcodeVal] = useState('QUICKTOOLS-2026');
  const [barcodeFormat, setBarcodeFormat] = useState('CODE128');
  const [barcodeError, setBarcodeError] = useState<string | null>(null);
  const barcodeSvgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!barcodeSvgRef.current) return;
    if (!barcodeVal.trim()) {
      setBarcodeError('Enter a value to generate a barcode.');
      return;
    }
    try {
      JsBarcode(barcodeSvgRef.current, barcodeVal, {
        format: barcodeFormat,
        lineColor: '#0f172a',
        background: '#ffffff',
        width: 2,
        height: 90,
        displayValue: true,
        margin: 12,
      });
      setBarcodeError(null);
    } catch (err) {
      setBarcodeError(
        err instanceof Error ? err.message : 'Invalid value for the selected barcode format.'
      );
    }
  }, [barcodeVal, barcodeFormat]);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Barcode Value</label>
          <input
            value={barcodeVal}
            onChange={(e) => setBarcodeVal(e.target.value)}
            className="w-full bg-surface-subtle border border-border focus:border-ring rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs text-muted-foreground mb-1.5">Symbology Format</label>
          <select
            value={barcodeFormat}
            onChange={(e) => {
              const fmt = e.target.value;
              setBarcodeFormat(fmt);
              if (fmt === 'EAN13' && !/^\d{12,13}$/.test(barcodeVal)) setBarcodeVal('590123412345');
              if (fmt === 'UPC' && !/^\d{11,12}$/.test(barcodeVal)) setBarcodeVal('12345678901');
              if (fmt === 'ITF14' && !/^\d{14}$/.test(barcodeVal)) setBarcodeVal('10012345678902');
            }}
            className="w-full bg-surface-subtle border border-border rounded-xl px-3.5 py-2.5 text-sm text-foreground"
          >
            <option value="CODE128">CODE128 (Alphanumeric)</option>
            <option value="CODE39">CODE39</option>
            <option value="EAN13">EAN-13 (12–13 digits)</option>
            <option value="UPC">UPC-A (11–12 digits)</option>
            <option value="ITF14">ITF-14 (14 digits)</option>
          </select>
        </div>
      </div>

      {barcodeError && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs p-3 rounded-xl">
          {barcodeError}
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 flex items-center justify-center overflow-x-auto min-h-[140px]">
        <svg ref={barcodeSvgRef} />
      </div>

      <button
        onClick={() => {
          if (!barcodeSvgRef.current) return;
          downloadFile(
            barcodeSvgRef.current.outerHTML,
            `barcode-${barcodeFormat.toLowerCase()}.svg`,
            'image/svg+xml'
          );
        }}
        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition"
      >
        <Download className="w-3.5 h-3.5" /> Download Barcode SVG
      </button>
    </div>
  );
}
