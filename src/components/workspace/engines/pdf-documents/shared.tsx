'use client';

import { PDFDocument } from 'pdf-lib';
import { FileDropzone } from '@/components/ui/FileDropzone';
import { Input } from '@/components/ui/Input';

export async function inspectPdfPageCount(file: File): Promise<number> {
  const buf = await file.arrayBuffer();
  const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
  return doc.getPageCount();
}

export function UploadBox({
  label,
  accept,
  multiple,
  onFiles,
}: {
  label: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: FileList) => void;
}) {
  return (
    <FileDropzone
      label={label}
      accept={accept}
      multiple={multiple}
      hint="Processed 100% locally in browser memory · 0 bytes uploaded"
      onFiles={onFiles}
    />
  );
}

export function NumInput({
  label,
  val,
  min,
  max,
  onChange,
}: {
  label: string;
  val: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  return (
    <div>
      <label className="block text-[11px] font-medium text-muted-foreground mb-1">{label}</label>
      <Input
        type="number"
        min={min}
        max={max}
        value={val}
        onChange={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
        className="py-1.5 text-xs font-mono tabular-nums"
      />
    </div>
  );
}

export function Feedback({ error, status }: { error: string | null; status: string | null }) {
  return (
    <>
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs px-3.5 py-3 rounded-lg">
          {error}
        </div>
      )}
      {status && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs px-3.5 py-3 rounded-lg">
          {status}
        </div>
      )}
    </>
  );
}