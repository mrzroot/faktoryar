import type { Expense, Invoice, InvoiceItem, Lang, Product } from '../types';
import { getJalaliMonthKey } from './jalali';

export interface InvoiceTotals {
  subtotalRial: number;
  discountRial: number;
  taxableRial: number;
  vatRial: number;
  totalRial: number;
}

export interface MonthlyPoint {
  key: string;
  labelFa: string;
  labelEn: string;
  revenueRial: number;
  expenseRial: number;
}

export interface ProfitLossReport {
  totalRevenueRial: number;
  unpaidReceivablesRial: number;
  totalExpensesRial: number;
  netProfitRial: number;
  monthlySeries: MonthlyPoint[];
}

export function calculateInvoiceTotals(
  items: Pick<InvoiceItem, 'quantity' | 'unitPriceRial'>[],
  discountRial: number,
  vatPercent: number,
): InvoiceTotals {
  const subtotalRial = items.reduce(
    (sum, item) => sum + Math.max(0, Math.round(item.quantity * item.unitPriceRial)),
    0,
  );
  const clampedDiscount = Math.min(Math.max(0, Math.round(discountRial)), subtotalRial);
  const taxableRial = Math.max(0, subtotalRial - clampedDiscount);
  const clampedVat = Math.min(Math.max(0, vatPercent), 100);
  const vatRial = Math.round((taxableRial * clampedVat) / 100);
  const totalRial = taxableRial + vatRial;
  return {
    subtotalRial,
    discountRial: clampedDiscount,
    taxableRial,
    vatRial,
    totalRial,
  };
}

export function calculateProfitAndLoss(
  invoices: Invoice[],
  expenses: Expense[],
): ProfitLossReport {
  let totalRevenueRial = 0;
  let unpaidReceivablesRial = 0;
  const buckets = new Map<string, MonthlyPoint>();

  const ensureBucket = (iso: string) => {
    const m = getJalaliMonthKey(iso);
    let b = buckets.get(m.key);
    if (!b) {
      b = { key: m.key, labelFa: m.labelFa, labelEn: m.labelEn, revenueRial: 0, expenseRial: 0 };
      buckets.set(m.key, b);
    }
    return b;
  };

  for (const inv of invoices) {
    const totals = calculateInvoiceTotals(inv.items, inv.discountRial, inv.vatPercent);
    if (inv.status === 'paid') {
      totalRevenueRial += totals.totalRial;
      ensureBucket(inv.dateISO).revenueRial += totals.totalRial;
    } else if (inv.status === 'unpaid') {
      unpaidReceivablesRial += totals.totalRial;
    }
  }

  let totalExpensesRial = 0;
  for (const exp of expenses) {
    const amt = Math.max(0, Math.round(exp.amountRial));
    totalExpensesRial += amt;
    ensureBucket(exp.dateISO).expenseRial += amt;
  }

  const monthlySeries = Array.from(buckets.values()).sort((a, b) => a.key.localeCompare(b.key));

  return {
    totalRevenueRial,
    unpaidReceivablesRial,
    totalExpensesRial,
    netProfitRial: totalRevenueRial - totalExpensesRial,
    monthlySeries,
  };
}

export function getLowStockProducts(products: Product[]): Product[] {
  return products.filter((p) => p.stock <= p.minStock).sort((a, b) => a.stock - b.stock);
}

export function validateProduct(
  input: { name: string; priceRial: number; costRial: number; stock: number; minStock: number },
  lang: Lang,
): string | null {
  if (!input.name.trim()) {
    return lang === 'fa' ? 'نام کالا یا خدمت الزامی است.' : 'Product or service name is required.';
  }
  if (input.priceRial < 0 || input.costRial < 0) {
    return lang === 'fa' ? 'قیمت و بهای تمام‌شده نمی‌تواند منفی باشد.' : 'Price and cost cannot be negative.';
  }
  if (input.stock < 0 || input.minStock < 0) {
    return lang === 'fa' ? 'موجودی و حداقل موجودی نمی‌تواند منفی باشد.' : 'Stock levels cannot be negative.';
  }
  return null;
}

export function validateCustomer(input: { name: string }, lang: Lang): string | null {
  if (!input.name.trim()) {
    return lang === 'fa' ? 'نام مشتری الزامی است.' : 'Customer name is required.';
  }
  return null;
}

export function validateInvoice(
  input: { customerName: string; items: InvoiceItem[]; vatPercent: number },
  lang: Lang,
): string | null {
  if (!input.customerName.trim()) {
    return lang === 'fa' ? 'انتخاب یا ورود نام مشتری الزامی است.' : 'Customer name is required.';
  }
  if (!input.items.length || input.items.some((i) => !i.title.trim() || i.quantity <= 0 || i.unitPriceRial < 0)) {
    return lang === 'fa'
      ? 'حداقل یک ردیف معتبر با عنوان، تعداد مثبت و فی غیرمنفی وارد کنید.'
      : 'Add at least one valid line item with title, positive quantity, and non-negative price.';
  }
  if (input.vatPercent < 0 || input.vatPercent > 100) {
    return lang === 'fa' ? 'درصد مالیات باید بین ۰ تا ۱۰۰ باشد.' : 'VAT percentage must be between 0 and 100.';
  }
  return null;
}

export function validateExpense(input: { title: string; amountRial: number }, lang: Lang): string | null {
  if (!input.title.trim()) {
    return lang === 'fa' ? 'شرح هزینه الزامی است.' : 'Expense title is required.';
  }
  if (input.amountRial <= 0) {
    return lang === 'fa' ? 'مبلغ هزینه باید بزرگ‌تر از صفر باشد.' : 'Expense amount must be greater than zero.';
  }
  return null;
}
