'use client';

export default function ToolLoadingFallback() {
  return (
    <div className="space-y-4 animate-pulse py-4" aria-busy="true" aria-label="Loading tool workspace">
      <div className="h-10 w-2/3 bg-surface-subtle rounded-xl" />
      <div className="h-36 w-full bg-surface-subtle border border-border rounded-2xl" />
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="h-20 bg-surface-subtle border border-border rounded-2xl" />
        <div className="h-20 bg-surface-subtle border border-border rounded-2xl" />
        <div className="h-20 bg-surface-subtle border border-border rounded-2xl" />
      </div>
    </div>
  );
}