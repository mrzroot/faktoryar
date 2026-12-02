import { describe, expect, it } from 'vitest';
import {
  calculateInvoiceTotals,
  calculateProfitAndLoss,
  getLowStockProducts,
  validateProduct,
} from '../src/lib/calculations';
import { formatCurrency, formatJalaliDate, gregorianToJalali } from '../src/lib/jalali';
import { exportBackupJson, parseBackupJson } from '../src/lib/storage';
import type { Expense, Invoice, Product } from '../src/types';

describe('jalali and currency formatting', () => {
  it('converts Gregorian dates to Jalali accurately', () => {
    expect(gregorianToJalali(2026, 3, 21)).toEqual([1405, 1, 1]);
    expect(formatJalaliDate('2026-03-21', 'en')).toBe('1405/01/01');
    expect(formatJalaliDate('2026-03-21', 'fa')).toBe('۱۴۰۵/۰۱/۰۱');
  });

  it('formats Rial and Toman cleanly', () => {
    expect(formatCurrency(500000, 'toman', 'en')).toBe('50,000 Toman');
    expect(formatCurrency(500000, 'rial', 'en')).toBe('500,000 Rial');
  });
});

describe('invoice and P&L calculations', () => {
  it('calculates subtotal, clamped discount, VAT, and grand total', () => {
    const res = calculateInvoiceTotals(
      [
        { quantity: 2, unitPriceRial: 1_000_000 },
        { quantity: 1, unitPriceRial: 500_000 },
      ],
      300_000,
      10,
    );
    expect(res).toEqual({
      subtotalRial: 2_500_000,
      discountRial: 300_000,
      taxableRial: 2_200_000,
      vatRial: 220_000,
      totalRial: 2_420_000,
    });
  });

  it('computes P&L across paid invoices, unpaid receivables, and expenses', () => {
    const invoices: Invoice[] = [
      {
        id: '1', number: '101', kind: 'invoice', status: 'paid', customerId: 'c1', customerName: 'A',
        dateISO: '2026-11-01', dueDateISO: '2026-11-01',
        items: [{ id: 'i1', title: 'Item', quantity: 1, unitPriceRial: 1_000_000 }],
        discountRial: 0, vatPercent: 10, notes: '', createdAt: '2026-11-01',
      },
      {
        id: '2', number: '102', kind: 'invoice', status: 'unpaid', customerId: 'c1', customerName: 'A',
        dateISO: '2026-11-02', dueDateISO: '2026-11-02',
        items: [{ id: 'i2', title: 'Item', quantity: 1, unitPriceRial: 500_000 }],
        discountRial: 0, vatPercent: 0, notes: '', createdAt: '2026-11-02',
      },
    ];
    const expenses: Expense[] = [
      { id: 'e1', title: 'Rent', category: 'Ops', amountRial: 400_000, dateISO: '2026-11-05', notes: '', createdAt: '2026-11-05' },
    ];
    const pnl = calculateProfitAndLoss(invoices, expenses);
    expect(pnl.totalRevenueRial).toBe(1_100_000);
    expect(pnl.unpaidReceivablesRial).toBe(500_000);
    expect(pnl.totalExpensesRial).toBe(400_000);
    expect(pnl.netProfitRial).toBe(700_000);
  });

  it('detects low-stock products and validates inputs', () => {
    const prods: Product[] = [
      { id: 'p1', sku: '1', name: 'Ok', category: 'C', unit: 'u', priceRial: 10, costRial: 5, stock: 12, minStock: 5, updatedAt: '' },
      { id: 'p2', sku: '2', name: 'Low', category: 'C', unit: 'u', priceRial: 10, costRial: 5, stock: 2, minStock: 5, updatedAt: '' },
    ];
    expect(getLowStockProducts(prods).map((p) => p.id)).toEqual(['p2']);
    expect(validateProduct({ name: '', priceRial: 0, costRial: 0, stock: 0, minStock: 0 }, 'en')).not.toBeNull();
  });

  it('validates and roundtrips backup JSON', () => {
    const raw = exportBackupJson({
      app: 'faktoryar',
      version: 1,
      exportedAt: '2026-12-01',
      shopProfile: { name: 'Shop', phone: '', address: '', economicCode: '' },
      currency: 'toman',
      products: [],
      customers: [],
      invoices: [],
      expenses: [],
    });
    expect(parseBackupJson(raw).app).toBe('faktoryar');
    expect(() => parseBackupJson('{"app":"other"}')).toThrow('INVALID_SCHEMA');
  });
});
