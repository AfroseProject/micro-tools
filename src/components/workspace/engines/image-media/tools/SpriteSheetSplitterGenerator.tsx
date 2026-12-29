'use client';

import { useEffect, useState } from 'react';
import JSZip from 'jszip';
import { Download, Upload } from 'lucide-react';
import { downloadBlob, loadImageElement } from '../shared';

export default function SpriteSheetSplitterGenerator() {
  const [spriteMode, setSpriteMode] = useState<'generate' | 'split'>('generate');
  const [spriteFiles, setSpriteFiles] = useState<File[]>([]);
  const [spriteCols, setSpriteCols] = useState(4);
  const [splitRows, setSplitRows] = useState(2);
  const [splitCols, setSplitCols] = useState(2);
  const [spriteSheetUrl, setSpriteSheetUrl] = useState<string | null>(null);
  const [splitSource, setSplitSource] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (spriteSheetUrl) URL.revokeObjectURL(spriteSheetUrl);
    };
  }, [spriteSheetUrl]);

  useEffect(() => {
    return () => {
      if (splitSource) URL.revokeObjectURL(splitSource);
    };
  }, [splitSource]);

  const buildSheet = async () => {
    if (spriteFiles.length === 0) return;
    const frameUrls = spriteFiles.map((f) => URL.createObjectURL(f));
    try {
      const imgs = await Promise.all(frameUrls.map((u) => loadImageElement(u)));
      const cellW = Math.max(...imgs.map((i) => i.naturalWidth));
      const cellH = Math.max(...imgs.map((i) => i.naturalHeight));
      const cols = Math.max(1, Math.min(spriteCols, imgs.length));
      const rows = Math.ceil(imgs.length / cols);
      const c = document.createElement('canvas');
      c.width = cols * cellW;
      c.height = rows * cellH;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      imgs.forEach((img, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        ctx.drawImage(img, col * cellW, row * cellH);
      });
      c.toBlob((b) => {
        if (b) setSpriteSheetUrl(URL.createObjectURL(b));
      }, 'image/png');
    } finally {
      frameUrls.forEach((u) => URL.revokeObjectURL(u));
    }
  };

  const splitSheetZip = async () => {
    if (!splitSource) return;
    const img = await loadImageElement(splitSource);
    const tileW = Math.floor(img.naturalWidth / splitCols);
    const tileH = Math.floor(img.naturalHeight / splitRows);
    const zip = new JSZip();
    let idx = 1;
    for (let r = 0; r < splitRows; r++) {
      for (let col = 0; col < splitCols; col++) {
        const c = document.createElement('canvas');
        c.width = tileW;
        c.height = tileH;
        c.getContext('2d')?.drawImage(img, col * tileW, r * tileH, tileW, tileH, 0, 0, tileW, tileH);
        const blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/png'));
        if (blob) zip.file(`sprite-${String(idx++).padStart(2, '0')}.png`, blob);
      }
    }
    downloadBlob(await zip.generateAsync({ type: 'blob' }), 'split-sprites.zip');
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button
          onClick={() => setSpriteMode('generate')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            spriteMode === 'generate'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Generate Sprite Sheet
        </button>
        <button
          onClick={() => setSpriteMode('split')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold ${
            spriteMode === 'split'
              ? 'bg-indigo-600 text-white'
              : 'bg-surface-subtle text-muted-foreground border border-border'
          }`}
        >
          Split Sprite Sheet
        </button>
      </div>

      {spriteMode === 'generate' ? (
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-7 cursor-pointer bg-surface-subtle/60">
            <Upload className="w-6 h-6 text-indigo-400 mb-2" />
            <span className="text-sm font-semibold text-foreground">
              Upload Multiple Sprite Frames ({spriteFiles.length} selected)
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setSpriteFiles(Array.from(e.target.files || []))}
              className="hidden"
            />
          </label>
          <div className="flex items-center gap-3 text-xs">
            <label className="text-muted-foreground">Columns:</label>
            <input
              type="number"
              min={1}
              max={16}
              value={spriteCols}
              onChange={(e) => setSpriteCols(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
            />
            <button
              onClick={buildSheet}
              disabled={spriteFiles.length === 0}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
            >
              Build Sheet
            </button>
          </div>
          {spriteSheetUrl && (
            <div className="space-y-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={spriteSheetUrl} alt="Sprite sheet" className="max-h-72 rounded-xl border border-border" />
              <a
                href={spriteSheetUrl}
                download="sprite-sheet.png"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
              >
                <Download className="w-4 h-4" /> Download Sprite Sheet PNG
              </a>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-2xl p-7 cursor-pointer bg-surface-subtle/60">
            <Upload className="w-6 h-6 text-indigo-400 mb-2" />
            <span className="text-sm font-semibold text-foreground">Upload Sprite Sheet Image to Split</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setSplitSource(URL.createObjectURL(f));
              }}
              className="hidden"
            />
          </label>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="text-muted-foreground">Rows:</label>
            <input
              type="number"
              min={1}
              max={20}
              value={splitRows}
              onChange={(e) => setSplitRows(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
            />
            <label className="text-muted-foreground">Cols:</label>
            <input
              type="number"
              min={1}
              max={20}
              value={splitCols}
              onChange={(e) => setSplitCols(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 bg-surface-subtle border border-border rounded-xl px-3 py-2 text-foreground"
            />
            <button
              onClick={splitSheetZip}
              disabled={!splitSource}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 font-semibold text-white"
            >
              <Download className="w-4 h-4" /> Split &amp; Download ZIP
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
