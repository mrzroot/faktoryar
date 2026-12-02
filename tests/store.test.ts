import { beforeEach, describe, expect, it } from 'vitest';
import { useAppStore } from '../src/store/useAppStore';

describe('useAppStore CRUD and stock integration', () => {
  beforeEach(() => {
    if (typeof localStorage !== 'undefined' && typeof localStorage.clear === 'function') {
      localStorage.clear();
    }
    useAppStore.getState().clearAllData();
  });

  it('adds products, issues an invoice, decrements stock, and restores backup', () => {
    const store = useAppStore.getState();
    store.addProduct({
      sku: 'TEST-1',
      name: 'Coffee Bag',
      category: 'Goods',
      unit: 'bag',
      priceRial: 500_000,
      costRial: 300_000,
      stock: 10,
      minStock: 3,
    });
    const prod = useAppStore.getState().products[0];
    expect(prod.stock).toBe(10);

    useAppStore.getState().addInvoice({
      number: 'FY-1',
      kind: 'invoice',
      status: 'paid',
      customerId: 'c1',
      customerName: 'Ali',
      dateISO: '2026-12-01',
      dueDateISO: '2026-12-01',
      items: [{ id: 'row1', productId: prod.id, title: prod.name, quantity: 4, unitPriceRial: 500_000 }],
      discountRial: 0,
      vatPercent: 10,
      notes: '',
    });

    expect(useAppStore.getState().products[0].stock).toBe(6);

    const backup = useAppStore.getState().exportBackup();
    useAppStore.getState().clearAllData();
    expect(useAppStore.getState().products).toHaveLength(0);

    useAppStore.getState().importBackup(backup);
    expect(useAppStore.getState().products[0].stock).toBe(6);
    expect(useAppStore.getState().invoices).toHaveLength(1);
  });

  it('loads clearly labeled demo data and clears cleanly', () => {
    useAppStore.getState().loadDemoData();
    const s = useAppStore.getState();
    expect(s.isDemoData).toBe(true);
    expect(s.products.length).toBeGreaterThan(0);
    expect(s.invoices.length).toBeGreaterThan(0);
    s.clearAllData();
    expect(useAppStore.getState().products).toHaveLength(0);
  });
});
