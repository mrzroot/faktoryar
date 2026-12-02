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

type Row = Record<string, unknown>;

function row(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function strings(value: Row, keys: readonly string[]): boolean {
  return keys.every((key) => typeof value[key] === 'string');
}

function numbers(value: Row, keys: readonly string[]): boolean {
  return keys.every((key) => typeof value[key] === 'number' && Number.isFinite(value[key]));
}

function collection(value: unknown, validate: (entry: Row) => boolean): boolean {
  return Array.isArray(value) && value.every((entry) => row(entry) && validate(entry));
}

function validBackup(value: unknown): value is FaktoryarBackup {
  if (!row(value) || value.app !== 'faktoryar' || value.version !== 1 ||
      typeof value.exportedAt !== 'string' || !Number.isFinite(Date.parse(value.exportedAt)) ||
      (value.currency !== 'toman' && value.currency !== 'rial') ||
      !row(value.shopProfile) || !strings(value.shopProfile, ['name', 'phone', 'address', 'economicCode'])) {
    return false;
  }
  return collection(value.products, (p) =>
    strings(p, ['id', 'sku', 'name', 'category', 'unit', 'updatedAt']) &&
    numbers(p, ['priceRial', 'costRial', 'stock', 'minStock'])) &&
    collection(value.customers, (c) =>
      strings(c, ['id', 'name', 'phone', 'email', 'address', 'notes', 'createdAt'])) &&
    collection(value.invoices, (i) =>
      strings(i, ['id', 'number', 'customerId', 'customerName', 'dateISO', 'dueDateISO', 'notes', 'createdAt']) &&
      (i.kind === 'invoice' || i.kind === 'quotation') &&
      (i.status === 'quotation' || i.status === 'unpaid' || i.status === 'paid') &&
      numbers(i, ['discountRial', 'vatPercent']) &&
      collection(i.items, (item) =>
        strings(item, ['id', 'title']) && numbers(item, ['quantity', 'unitPriceRial']) &&
        (item.productId === undefined || typeof item.productId === 'string'))) &&
    collection(value.expenses, (e) =>
      strings(e, ['id', 'title', 'category', 'dateISO', 'notes', 'createdAt']) && numbers(e, ['amountRial']));
}

export function parseBackupJson(raw: string): FaktoryarBackup {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error('INVALID_JSON');
  }
  if (!validBackup(parsed)) throw new Error('INVALID_SCHEMA');
  return parsed;
}
