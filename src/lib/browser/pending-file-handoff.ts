const DB_NAME = 'qt-pending-file-handoff-v1';
const STORE_NAME = 'pending';
const RECORD_KEY = 'latest';
const HANDOFF_TTL_MS = 5 * 60 * 1000;

interface PendingFileRecord {
  slug: string;
  file: Blob;
  name: string;
  type: string;
  lastModified: number;
  stagedAt: number;
}

function openHandoffDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function toFile(record: PendingFileRecord): File {
  if (typeof File !== 'undefined' && record.file instanceof File) {
    return record.file;
  }
  return new File([record.file], record.name, {
    type: record.type,
    lastModified: record.lastModified,
  });
}

export async function stagePendingFile(slug: string, file: File): Promise<boolean> {
  const db = await openHandoffDb();
  if (!db) return false;

  const record: PendingFileRecord = {
    slug,
    file,
    name: file.name,
    type: file.type,
    lastModified: file.lastModified || Date.now(),
    stagedAt: Date.now(),
  };

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record, RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
      tx.onabort = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function clearPendingFile(): Promise<void> {
  const db = await openHandoffDb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function consumePendingFile(slug: string): Promise<File | null> {
  const db = await openHandoffDb();
  if (!db) return null;

  const record = await new Promise<PendingFileRecord | null>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const getReq = store.get(RECORD_KEY);
      let matched: PendingFileRecord | null = null;

      getReq.onsuccess = () => {
        const val = getReq.result as PendingFileRecord | undefined;
        if (!val) return;
        const expired = Date.now() - val.stagedAt > HANDOFF_TTL_MS;
        if (expired) {
          store.delete(RECORD_KEY);
          return;
        }
        if (val.slug === slug) {
          matched = val;
          store.delete(RECORD_KEY);
        }
      };

      tx.oncomplete = () => {
        db.close();
        resolve(matched);
      };
      tx.onerror = () => {
        db.close();
        resolve(null);
      };
      tx.onabort = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });

  return record ? toFile(record) : null;
}
