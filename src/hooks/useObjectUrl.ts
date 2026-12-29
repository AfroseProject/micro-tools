'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface ObjectUrlApi {
  createObjectURL: (blob: Blob) => string;
  revokeObjectURL: (url: string) => void;
}

/**
 * Pure lifecycle manager backing `useObjectUrl`, testable in Node without a DOM.
 * Always revokes the previous URL on replacement, reset, or unmount/dispose.
 */
export function createObjectUrlManager(api: ObjectUrlApi = URL) {
  let current: string | null = null;

  const setFromBlob = (blob: Blob | null): string | null => {
    if (current) {
      api.revokeObjectURL(current);
      current = null;
    }
    if (!blob) return null;
    current = api.createObjectURL(blob);
    return current;
  };

  const dispose = (): void => {
    if (current) {
      api.revokeObjectURL(current);
      current = null;
    }
  };

  const getCurrent = (): string | null => current;

  return { setFromBlob, dispose, getCurrent };
}

export function useObjectUrl() {
  const [url, setUrl] = useState<string | null>(null);
  const managerRef = useRef<ReturnType<typeof createObjectUrlManager> | null>(null);

  const setFromBlob = useCallback((blob: Blob | null) => {
    if (managerRef.current == null) {
      managerRef.current = createObjectUrlManager();
    }
    const next = managerRef.current.setFromBlob(blob);
    setUrl(next);
    return next;
  }, []);

  useEffect(() => {
    return () => {
      managerRef.current?.dispose();
    };
  }, []);

  return { url, setFromBlob };
}
