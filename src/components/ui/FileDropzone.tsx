'use client';

import { useState } from 'react';
import { Upload, X, FileCheck2 } from 'lucide-react';

export interface FileDropzoneProps {
  label: string;
  accept: string;
  multiple?: boolean;
  hint?: string;
  selectedFileName?: string | null;
  selectedFileSize?: string | null;
  onFiles: (files: FileList) => void;
  onClear?: () => void;
}

export function FileDropzone({
  label,
  accept,
  multiple,
  hint = 'Processed 100% locally in browser memory · 0 bytes uploaded',
  selectedFileName,
  selectedFileSize,
  onFiles,
  onClear,
}: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <div className="space-y-2">
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            onFiles(e.dataTransfer.files);
          }
        }}
        className={`group flex flex-col items-center justify-center rounded-xl border border-dashed p-7 cursor-pointer text-center transition ${
          dragging
            ? 'border-ring bg-ring/10 ring-2 ring-ring/20'
            : 'border-border hover:border-border-strong bg-surface-subtle/50 hover:bg-surface-subtle'
        }`}
      >
        <div
          className={`mb-2.5 flex h-10 w-10 items-center justify-center rounded-lg border transition ${
            dragging
              ? 'border-ring/50 bg-ring/20 text-ring'
              : 'border-border bg-surface text-muted-foreground group-hover:border-ring group-hover:text-ring'
          }`}
        >
          <Upload className="w-4 h-4" />
        </div>
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-[11px] text-muted-foreground mt-1">{hint}</span>
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onFiles(e.target.files);
            }
          }}
          className="hidden"
        />
      </label>

      {selectedFileName && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface-subtle px-3 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <FileCheck2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="text-foreground font-medium truncate">{selectedFileName}</span>
            {selectedFileSize && (
              <span className="rounded bg-surface-hover px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground shrink-0">
                {selectedFileSize}
              </span>
            )}
          </div>
          {onClear && (
            <button
              type="button"
              onClick={onClear}
              aria-label="Clear selected file"
              className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-surface-hover"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}