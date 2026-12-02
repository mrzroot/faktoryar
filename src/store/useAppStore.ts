import { create } from 'zustand';
import { readLanguage, readTheme, saveLanguage, saveTheme } from '../lib/preferences';
import type {
  CurrencyUnit,
  Customer,
  Expense,
  FaktoryarBackup,
  Invoice,
  Lang,
  Product,
  ShopProfile,
  ThemeMode,
} from '../types';
import {
  DEMO_CUSTOMERS,
  DEMO_EXPENSES,
  DEMO_INVOICES,
  DEMO_PRODUCTS,
  DEMO_SHOP_PROFILE,
} from '../lib/demoData';
import { todayISO } from '../lib/jalali';
import {
  exportBackupJson,
  loadPersistedState,
  parseBackupJson,
  savePersistedState,
} from '../lib/storage';

interface PersistedPayload {
  lang: Lang;
  theme: ThemeMode;
  currency: CurrencyUnit;
  isDemoData: boolean;
  shopProfile: ShopProfile;
  products: Product[];
  customers: Customer[];
  invoices: Invoice[];
  expenses: Expense[];
}

export interface AppState extends PersistedPayload {
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setLang: (lang: Lang) => void;
  setTheme: (theme: ThemeMode) => void;
  setCurrency: (currency: CurrencyUnit) => void;
  updateShopProfile: (profile: ShopProfile) => void;

  addProduct: (input: Omit<Product, 'id' | 'updatedAt'>) => void;
  updateProduct: (id: string, patch: Partial<Omit<Product, 'id'>>) => void;
  deleteProduct: (id: string) => void;

  addCustomer: (input: Omit<Customer, 'id' | 'createdAt'>) => void;
  updateCustomer: (id: string, patch: Partial<Omit<Customer, 'id'>>) => void;
  deleteCustomer: (id: string) => void;

  addInvoice: (input: Omit<Invoice, 'id' | 'createdAt'>) => void;
  updateInvoiceStatus: (id: string, status: Invoice['status']) => void;
  deleteInvoice: (id: string) => void;

  addExpense: (input: Omit<Expense, 'id' | 'createdAt'>) => void;
  deleteExpense: (id: string) => void;

  loadDemoData: () => void;
  clearAllData: () => void;
  exportBackup: () => string;
  importBackup: (rawJson: string) => void;
}

const DEFAULT_SHOP: ShopProfile = {
  name: 'فروشگاه من',
  phone: '',
  address: '',
  economicCode: '',
};

export function hasBusinessData(state: PersistedPayload): boolean {
  return [state.products, state.customers, state.invoices, state.expenses].some((rows) => rows.length > 0) ||
    (Object.keys(DEFAULT_SHOP) as (keyof ShopProfile)[]).some((key) => state.shopProfile[key] !== DEFAULT_SHOP[key]);
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function persistSnapshot(state: AppState): void {
  const payload: PersistedPayload = {
    lang: state.lang,
    theme: state.theme,
    currency: state.currency,
    isDemoData: state.isDemoData,
    shopProfile: state.shopProfile,
    products: state.products,
    customers: state.customers,
    invoices: state.invoices,
    expenses: state.expenses,
  };
  void savePersistedState(payload);
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  lang: 'fa',
  theme: 'auto',
  currency: 'toman',
  isDemoData: false,
  shopProfile: DEFAULT_SHOP,
  products: [],
  customers: [],
  invoices: [],
  expenses: [],

  hydrate: async () => {
    const saved = await loadPersistedState<PersistedPayload>();
    set({ ...saved, lang: readLanguage(saved?.lang), theme: readTheme(saved?.theme), hydrated: true });
  },

  setLang: (lang) => {
    saveLanguage(lang);
    set({ lang });
    persistSnapshot(get());
  },

  setTheme: (theme) => {
    saveTheme(theme);
    set({ theme });
    persistSnapshot(get());
  },

  setCurrency: (currency) => {
    set({ currency });
    persistSnapshot(get());
  },

  updateShopProfile: (shopProfile) => {
    set({ shopProfile });
    persistSnapshot(get());
  },

  addProduct: (input) => {
    const next: Product = { ...input, id: makeId('prod'), updatedAt: todayISO() };
    set((s) => ({ products: [next, ...s.products], isDemoData: false }));
    persistSnapshot(get());
  },

  updateProduct: (id, patch) => {
    set((s) => ({
      products: s.products.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: todayISO() } : p)),
      isDemoData: false,
    }));
    persistSnapshot(get());
  },

  deleteProduct: (id) => {
    set((s) => ({ products: s.products.filter((p) => p.id !== id) }));
    persistSnapshot(get());
  },

  addCustomer: (input) => {
    const next: Customer = { ...input, id: makeId('cust'), createdAt: todayISO() };
    set((s) => ({ customers: [next, ...s.customers], isDemoData: false }));
    persistSnapshot(get());
  },

  updateCustomer: (id, patch) => {
    set((s) => ({
      customers: s.customers.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      isDemoData: false,
    }));
    persistSnapshot(get());
  },

  deleteCustomer: (id) => {
    set((s) => ({ customers: s.customers.filter((c) => c.id !== id) }));
    persistSnapshot(get());
  },

  addInvoice: (input) => {
    const next: Invoice = { ...input, id: makeId('inv'), createdAt: todayISO() };
    set((s) => {
      // Automatically decrement stock for paid/unpaid invoices (not quotations)
      const updatedProducts =
        next.kind === 'invoice'
          ? s.products.map((p) => {
              const sold = next.items
                .filter((it) => it.productId === p.id)
                .reduce((acc, it) => acc + it.quantity, 0);
              return sold > 0 ? { ...p, stock: Math.max(0, p.stock - sold), updatedAt: todayISO() } : p;
            })
          : s.products;
      return { invoices: [next, ...s.invoices], products: updatedProducts, isDemoData: false };
    });
    persistSnapshot(get());
  },

  updateInvoiceStatus: (id, status) => {
    set((s) => ({
      invoices: s.invoices.map((inv) =>
        inv.id === id
          ? { ...inv, status, kind: status === 'quotation' ? 'quotation' : 'invoice' }
          : inv,
      ),
    }));
    persistSnapshot(get());
  },

  deleteInvoice: (id) => {
    set((s) => ({ invoices: s.invoices.filter((inv) => inv.id !== id) }));
    persistSnapshot(get());
  },

  addExpense: (input) => {
    const next: Expense = { ...input, id: makeId('exp'), createdAt: todayISO() };
    set((s) => ({ expenses: [next, ...s.expenses], isDemoData: false }));
    persistSnapshot(get());
  },

  deleteExpense: (id) => {
    set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) }));
    persistSnapshot(get());
  },

  loadDemoData: () => {
    set({
      isDemoData: true,
      shopProfile: DEMO_SHOP_PROFILE,
      products: DEMO_PRODUCTS,
      customers: DEMO_CUSTOMERS,
      invoices: DEMO_INVOICES,
      expenses: DEMO_EXPENSES,
    });
    persistSnapshot(get());
  },

  clearAllData: () => {
    set({
      isDemoData: false,
      shopProfile: DEFAULT_SHOP,
      products: [],
      customers: [],
      invoices: [],
      expenses: [],
    });
    persistSnapshot(get());
  },

  exportBackup: () => {
    const s = get();
    const backup: FaktoryarBackup = {
      app: 'faktoryar',
      version: 1,
      exportedAt: new Date().toISOString(),
      shopProfile: s.shopProfile,
      currency: s.currency,
      products: s.products,
      customers: s.customers,
      invoices: s.invoices,
      expenses: s.expenses,
    };
    return exportBackupJson(backup);
  },

  importBackup: (rawJson) => {
    const parsed = parseBackupJson(rawJson);
    set({
      isDemoData: false,
      shopProfile: parsed.shopProfile ?? DEFAULT_SHOP,
      currency: parsed.currency ?? 'toman',
      products: parsed.products,
      customers: parsed.customers,
      invoices: parsed.invoices,
      expenses: parsed.expenses,
    });
    persistSnapshot(get());
  },
}));
