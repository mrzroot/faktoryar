import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useAppStore, hasBusinessData } from '../store/useAppStore';

type Operation = 'demo' | 'clear' | 'restore' | 'delete';
type Request = (operation: Operation, run: () => void) => void;

const Context = createContext<Request | null>(null);
const strings = {
  en: {
    demo: ['Replace records with demo data?', 'Demo data replaces your business profile, products, customers, invoices, and expenses.', 'Replace with demo data'],
    clear: ['Clear all business data?', 'This removes the business profile, products, customers, invoices, and expenses from this browser. You cannot undo it without a backup.', 'Clear all records'],
    restore: ['Restore this backup?', 'Restoring replaces your current business profile, products, customers, invoices, expenses, and display currency. The records are not merged.', 'Restore and replace'],
    delete: ['Delete this record?', 'The selected record will be removed. You cannot undo the deletion without a backup.', 'Delete record'],
    export: 'Download current backup', cancel: 'Cancel',
  },
  fa: {
    demo: ['اطلاعات با دادهٔ نمونه جایگزین شود؟', 'دادهٔ نمونه جایگزین مشخصات کسب‌وکار، کالاها، مشتریان، فاکتورها و هزینه‌ها می‌شود.', 'جایگزینی با دادهٔ نمونه'],
    clear: ['تمام داده‌های کسب‌وکار پاک شود؟', 'مشخصات کسب‌وکار، کالاها، مشتریان، فاکتورها و هزینه‌ها از این مرورگر پاک می‌شوند. بدون نسخهٔ پشتیبان نمی‌توان آن‌ها را برگرداند.', 'پاک کردن تمام اطلاعات'],
    restore: ['این نسخهٔ پشتیبان بازیابی شود؟', 'بازیابی، مشخصات کسب‌وکار، کالاها، مشتریان، فاکتورها، هزینه‌ها و واحد پول نمایش را جایگزین می‌کند. اطلاعات ادغام نمی‌شوند.', 'بازیابی و جایگزینی'],
    delete: ['این رکورد حذف شود؟', 'رکورد انتخاب‌شده حذف می‌شود. بدون نسخهٔ پشتیبان نمی‌توان آن را برگرداند.', 'حذف رکورد'],
    export: 'دانلود نسخهٔ پشتیبان فعلی', cancel: 'انصراف',
  },
} as const;

export function downloadBusinessBackup(): void {
  const blob = new Blob([useAppStore.getState().exportBackup()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `faktoryar-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Give the browser time to consume the URL before releasing it.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DataProtection({ children }: { children: ReactNode }) {
  const lang = useAppStore((s) => s.lang);
  const [pending, setPending] = useState<{ operation: Operation; run: () => void } | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (pending && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [pending]);

  const request: Request = (operation, run) => {
    if (operation === 'demo' && !hasBusinessData(useAppStore.getState())) {
      run();
    } else {
      setPending({ operation, run });
    }
  };

  const dismiss = () => {
    if (dialog.current?.open) dialog.current.close();
    setPending(null);
  };
  const labels = strings[lang];
  const copy = pending ? labels[pending.operation] : null;

  return (
    <Context.Provider value={request}>
      {children}
      <dialog
        ref={dialog}
        className="card data-protection no-print"
        aria-labelledby="data-protection-title"
        aria-describedby="data-protection-detail"
        onCancel={(event) => { event.preventDefault(); dismiss(); }}
      >
        {pending && copy && (
          <>
            <h2 id="data-protection-title">{copy[0]}</h2>
            <p id="data-protection-detail">{copy[1]}</p>
            <div className="data-protection-actions">
              <button type="button" className="btn" autoFocus onClick={dismiss}>{labels.cancel}</button>
              <button type="button" className="btn" onClick={downloadBusinessBackup}>{labels.export}</button>
              <button type="button" className="btn danger" onClick={() => { const { run } = pending; dismiss(); run(); }}>{copy[2]}</button>
            </div>
          </>
        )}
      </dialog>
    </Context.Provider>
  );
}

export function useDataProtection(): Request {
  const request = useContext(Context);
  if (!request) throw new Error('DataProtection provider required');
  return request;
}
