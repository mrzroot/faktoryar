<p align="center"><a href="https://mrzroot.github.io/faktoryar/"><picture><source media="(prefers-color-scheme: dark)" srcset=".github/assets/mrz-banner-dark.svg"><img src=".github/assets/mrz-banner-light.svg" alt="FaktorYar — Offline-first Persian business, inventory, and Jalali invoice ledger" width="100%"></picture></a></p>

<p align="center">
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/github/license/mrzroot/faktoryar?style=flat-square"></a>
  <img alt="TypeScript &amp; React 18" src="https://img.shields.io/badge/TypeScript-React%2018-c27803?style=flat-square">
  <img alt="Storage IndexedDB" src="https://img.shields.io/badge/storage-IndexedDB%20offline-157f4b?style=flat-square">
  <a href="https://github.com/mrzroot/faktoryar/commits"><img alt="Last commit" src="https://img.shields.io/github/last-commit/mrzroot/faktoryar?style=flat-square"></a>
</p>

<p align="center"><a href="https://mrzroot.github.io/faktoryar/?lang=en">Website &amp; App</a> · <a href="https://mrzroot.github.io/faktoryar/?lang=fa">نسخه فارسی سایت</a> · <a href="README.fa.md">مستندات فارسی</a> · <a href="LICENSE">License</a></p>

# FaktorYar (فاکتوریار)

**A Persian-first, offline-first business, inventory, invoicing, and P&L management application.** All records persist locally inside your browser (`IndexedDB`) with Jalali calendar support, Rial/Toman exact arithmetic, printable invoices, and validated JSON backups.

## Features
- **Bilingual Native Persian (RTL) & English (LTR)** with Vazirmatn typography and Jalali (Shamsi) calendar dates.
- **Rial & Toman Dual Display** with exact arithmetic for discounts, VAT %, and line items.
- **Inventory Management** with SKU, cost/sell pricing, low-stock alerts, and automatic stock deduction when invoices are issued.
- **Quotations & Printable Formal Invoices** (`window.print()` with clean print stylesheet & business profile header).
- **Customer & Expense Tracking** plus **Monthly P&L Reports** and UTF-8 CSV export.
- **Offline-First Storage** in browser `IndexedDB` with validated JSON Backup & Restore.
- **Interactive Invoice Desk** with editable presets, live receipt animation, and the real invoice math engine.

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
