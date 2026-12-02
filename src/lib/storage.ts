import type { FaktoryarBackup } from '../types';

const DB_NAME = 'faktoryar-db';
const STORE_NAME = 'kv';
const DATA_KEY = 'state-v1';

function hasIndexedDB(): boolean {
  return typeof indexedDB !== 'undefined';
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadPersistedState<T>(): Promise<T | null> {
  if (hasIndexedDB()) {
    try {
      const db = await openDB();
      return await new Promise<T | null>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(DATA_KEY);
        req.onsuccess = () => resolve((req.result as T) ?? null);
        req.onerror = () => reject(req.error);
      });
    } catch {
      // Fallback to localStorage below
    }
  }
  try {
    const raw = localStorage.getItem(DATA_KEY);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function savePersistedState<T>(value: T): Promise<void> {
  if (hasIndexedDB()) {
    try {
      const db = await openDB();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(value, DATA_KEY);
        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error);
      });
      return;
    } catch {
      // Fallback to localStorage below
    }
  }
  try {
    localStorage.setItem(DATA_KEY, JSON.stringify(value));
  } catch {
    // Ignore quota errors in restricted sandboxes
  }
}

export function exportBackupJson(backup: FaktoryarBackup): string {
  return JSON.stringify(backup, null, 2);
}

export function parseBackupJson(raw: string): FaktoryarBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('INVALID_JSON');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('INVALID_SCHEMA');
  }
  const obj = parsed as Partial<FaktoryarBackup>;
  if (
    obj.app !== 'faktoryar' ||
    !Array.isArray(obj.products) ||
    !Array.isArray(obj.customers) ||
    !Array.isArray(obj.invoices) ||
    !Array.isArray(obj.expenses)
  ) {
    throw new Error('INVALID_SCHEMA');
  }
  return obj as FaktoryarBackup;
}
