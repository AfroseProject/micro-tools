/**
 * Triggers a client-side file download from an in-memory Blob and defers
 * URL.revokeObjectURL to avoid racing with browser download initiation.
 */
export function downloadBlob(blob: Blob, filename: string, revokeDelayMs = 1000): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), revokeDelayMs);
}
