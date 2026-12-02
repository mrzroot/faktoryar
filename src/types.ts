export type Lang = 'fa' | 'en';
export type ThemeMode = 'auto' | 'light' | 'dark';
export type CurrencyUnit = 'toman' | 'rial';
export type InvoiceKind = 'invoice' | 'quotation';
export type InvoiceStatus = 'quotation' | 'unpaid' | 'paid';

export interface ShopProfile {
  name: string;
  phone: string;
  address: string;
  economicCode: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  unit: string;
  priceRial: number;
  costRial: number;
  stock: number;
  minStock: number;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
  createdAt: string;
}

export interface InvoiceItem {
  id: string;
  productId?: string;
  title: string;
  quantity: number;
  unitPriceRial: number;
}

export interface Invoice {
  id: string;
  number: string;
  kind: InvoiceKind;
  status: InvoiceStatus;
  customerId: string;
  customerName: string;
  dateISO: string;
  dueDateISO: string;
  items: InvoiceItem[];
  discountRial: number;
  vatPercent: number;
  notes: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  title: string;
  category: string;
  amountRial: number;
  dateISO: string;
  notes: string;
  createdAt: string;
}

export interface FaktoryarBackup {
  app: 'faktoryar';
  version: number;
  exportedAt: string;
  shopProfile: ShopProfile;
  currency: CurrencyUnit;
  products: Product[];
  customers: Customer[];
  invoices: Invoice[];
  expenses: Expense[];
}
