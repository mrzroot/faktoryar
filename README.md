# FaktorYar (فاکتوریار)

[Launch the business ledger](https://mrzroot.github.io/faktoryar/?lang=en)

**A Persian-first, offline-first business, inventory, invoicing, and P&L management application.**  
[نسخه فارسی README.fa.md](./README.fa.md)

## Features
- **Bilingual Native Persian (RTL) & English (LTR)** with Vazirmatn typography and Jalali (Shamsi) calendar dates.
- **Rial & Toman Dual Display** with exact arithmetic for discounts, VAT %, and line items.
- **Inventory Management** with SKU, cost/sell pricing, low-stock alerts, and automatic stock deduction when invoices are issued.
- **Quotations & Printable Formal Invoices** (`window.print()` with clean print stylesheet & business profile header).
- **Customer & Expense Tracking** plus **Monthly P&L Reports** and UTF-8 CSV export.
- **Offline-First Storage** in browser `IndexedDB` with validated JSON Backup & Restore.
- **Interactive Invoice Desk** with editable presets, a live receipt and the real invoice math engine.

## Tech Stack
- React 18 + TypeScript + Vite
- Zustand state management + IndexedDB persistence
- Vitest + jsdom unit & store test suite

## Local Setup & Verification
```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```

## Architecture
- `src/lib/jalali.ts`: Pure Gregorian-to-Jalali converter, Persian digit formatter, Rial/Toman formatter.
- `src/lib/calculations.ts`: Invoice subtotal/VAT/total math, P&L aggregation, low-stock checks, and bilingual input validators.
- `src/lib/storage.ts`: Typed IndexedDB (`faktoryar-db`) wrapper with `localStorage` fallback and schema-validated JSON backup/restore.
- `src/store/useAppStore.ts`: Zustand store synchronizing entities and user preferences.
- `src/pages/`: Hash-routed Intro Website (`#/`) and 7-section Business Application (`#/app/*`).

## Security & Limitations
- All business records are stored locally in your browser (`IndexedDB`) and never leave your device unless you export a backup JSON/CSV.
- Because `IndexedDB` is unencrypted browser storage tied to origin, avoid storing sensitive data on shared computers and regularly download JSON backups.
- Restore accepts a validated FaktorYar version 1 backup and replaces the current data; it does not merge records. Clear, restore, deletion and demo replacement of existing data require confirmation and offer a download of the current backup.

## License
MIT © Mohammadreza Zare (`mrzroot`)
