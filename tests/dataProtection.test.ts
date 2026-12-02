import { beforeEach, describe, expect, it } from 'vitest';
import { parseBackupJson } from '../src/lib/storage';
import { hasBusinessData, useAppStore } from '../src/store/useAppStore';

describe('backup validation and demo overwrite detection', () => {
  beforeEach(() => {
    useAppStore.getState().clearAllData();
  });

  it('detects real records even with an empty product catalog', () => {
    const store = useAppStore.getState();
    expect(hasBusinessData(store)).toBe(false);
    store.addCustomer({ name: 'Synthetic customer', phone: '', email: '', address: '', notes: '' });
    expect(useAppStore.getState().products).toHaveLength(0);
    expect(hasBusinessData(useAppStore.getState())).toBe(true);
    store.clearAllData();
    store.updateShopProfile({ name: 'Synthetic shop', phone: '', address: '', economicCode: '' });
    expect(hasBusinessData(useAppStore.getState())).toBe(true);
  });

  it('round-trips an app-exported version 1 backup with nested invoice lines', () => {
    const store = useAppStore.getState();
    store.loadDemoData();
    const raw = store.exportBackup();
    expect(parseBackupJson(raw)).toEqual(JSON.parse(raw));
    expect(parseBackupJson(raw).invoices[0].items).not.toHaveLength(0);
  });

  it('refuses malformed nested data without altering the current store', () => {
    const store = useAppStore.getState();
    store.loadDemoData();
    const snapshot = useAppStore.getState();
    const fresh = () => parseBackupJson(store.exportBackup());
    const corruptions = [
      { ...fresh(), version: 2 },
      { ...fresh(), currency: 'usd' },
      { ...fresh(), shopProfile: { ...snapshot.shopProfile, phone: null } },
      { ...fresh(), products: [null] },
      { ...fresh(), customers: [{ ...snapshot.customers[0], email: 123 }] },
      { ...fresh(), invoices: [{ ...snapshot.invoices[0], items: null }] },
      { ...fresh(), invoices: [{ ...snapshot.invoices[0], items: [{ id: 'one', title: 'Paper', quantity: '5', unitPriceRial: 10 }] }] },
      { ...fresh(), expenses: [{ ...snapshot.expenses[0], amountRial: '100' }] },
    ];
    for (const bad of corruptions) {
      expect(() => store.importBackup(JSON.stringify(bad))).toThrow('INVALID_SCHEMA');
      expect(useAppStore.getState()).toBe(snapshot);
    }
    expect(() => store.importBackup('{garbage')).toThrow('INVALID_JSON');
    expect(useAppStore.getState()).toBe(snapshot);
  });
});
