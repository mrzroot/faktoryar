import { useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, FileText, Package, Receipt, TrendingUp } from 'lucide-react';
import { useDataProtection } from '../components/DataProtection';
import { LedgerHeroCanvas } from '../components/LedgerHeroCanvas';
import { calculateInvoiceTotals } from '../lib/calculations';
import { formatCurrency } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';
import './landing.css';

const scenarios = {
  shop: {
    name: { fa: 'فروشگاه', en: 'Shop' },
    item: { fa: 'دفتر طراحی', en: 'Sketchbook' },
    quantity: 5, price: 420000, discount: 100000, vat: 10,
  },
  studio: {
    name: { fa: 'استودیو', en: 'Studio' },
    item: { fa: 'طراحی هویت بصری', en: 'Visual identity design' },
    quantity: 1, price: 4800000, discount: 300000, vat: 0,
  },
  workshop: {
    name: { fa: 'کارگاه', en: 'Workshop' },
    item: { fa: 'جعبه چوبی', en: 'Wooden case' },
    quantity: 12, price: 280000, discount: 240000, vat: 10,
  },
};

type Scenario = keyof typeof scenarios;
const scenarioKeys: Scenario[] = ['shop', 'studio', 'workshop'];

interface Props {
  onOpenApp: (route?: string) => void;
}

export function LandingPage({ onOpenApp }: Props) {
  const protect = useDataProtection();
  const { lang, currency, loadDemoData, isDemoData } = useAppStore();
  const [scenario, setScenario] = useState<Scenario>('shop');
  const [values, setValues] = useState({ quantity: 5, price: 420000, discount: 100000, vat: 10 });
  const heroRef = useRef<HTMLElement | null>(null);
  const receiptRef = useRef<HTMLElement | null>(null);
  const fa = lang === 'fa';
  const Arrow = fa ? ArrowLeft : ArrowRight;
  const { quantity, price, discount, vat } = values;
  const totals = calculateInvoiceTotals([{ quantity, unitPriceRial: price * 10 }], discount * 10, vat);
  const money = (amount: number) => formatCurrency(amount, currency, lang);
  const pulseKey = `${scenario}:${totals.totalRial}`;
  const inputs = [
    { key: 'quantity', name: fa ? 'تعداد' : 'Quantity', min: 1, max: 10000 },
    { key: 'price', name: fa ? 'قیمت واحد (تومان)' : 'Unit price (toman)', min: 0, max: 10000000000 },
    { key: 'discount', name: fa ? 'تخفیف (تومان)' : 'Discount (toman)', min: 0, max: 10000000000 },
    { key: 'vat', name: fa ? 'مالیات ارزش افزوده (%)' : 'VAT (%)', min: 0, max: 100 },
  ] as const;

  return (
    <main className="fy-ledger">
      <section className="fy-ledger-stage" ref={heroRef} aria-labelledby="ledger-title">
        <LedgerHeroCanvas pulseKey={pulseKey} hostRef={heroRef} targetRef={receiptRef} />
        <div className="fy-wrap fy-ledger-hero">
          <div className="fy-ledger-copy">
            <p className="fy-ledger-kicker">
              <span className="fy-stamp">IndexedDB · Offline-First</span>
              <span>{fa ? 'دفتر دیجیتال کسب‌وکار' : 'The small business ledger'}</span>
            </p>
            <h1 id="ledger-title">
              {fa ? (
                <>از فروش تا فاکتور، <span className="fy-accent-txt">حساب کار دست شماست.</span></>
              ) : (
                <>From sale to receipt, <span className="fy-accent-txt">keep the books in your hands.</span></>
              )}
            </h1>
            <p className="fy-ledger-deck">{fa
              ? 'کالاها، مشتری‌ها و هزینه‌های کسب‌وکارتان را در مرورگر ثبت کنید. فاکتور با تاریخ شمسی صادر کنید و موجودی و سود و زیان را کنار هم ببینید.'
              : 'Manage products, customers and expenses in your browser. Issue printable Jalali-dated invoices and see how every sale affects your stock and books.'}</p>
            <div className="fy-ledger-links">
              <button className="btn primary" type="button" onClick={() => onOpenApp('/app/dashboard')}>
                {fa ? 'باز کردن دفتر' : 'Open the ledger'} <Arrow size={18} aria-hidden="true" />
              </button>
              <a href="#invoice-preview">{fa ? 'کار با فاکتور نمونه' : 'Explore the sample receipt'} <ArrowDown size={15} aria-hidden="true" /></a>
            </div>
            <p className="fy-ledger-note">{fa ? 'بدون حساب کاربری · کلیک در پس‌زمینه برای ثبت نبض سند · ذخیره محلی و پشتیبان JSON.' : 'No account required · Click anywhere in the backdrop to pulse ledger ticks · Local storage with JSON backups.'}</p>
          </div>

          <div className="fy-ledger-bench" id="invoice-preview">
            <div className="fy-bench-heading">
              <h2>{fa ? 'میز فاکتور' : 'Invoice desk'}</h2>
              <p>{fa ? 'نمونه تعاملی با موتور اصلی فاکتور' : 'Interactive sample using the real invoice engine'}</p>
            </div>
            <div className="fy-ledger-presets" role="group" aria-label={fa ? 'نمونه‌های فاکتور' : 'Invoice samples'}>
              {scenarioKeys.map(key => (
                <button key={key} type="button" aria-pressed={key === scenario} onClick={() => {
                  const { quantity, price, discount, vat } = scenarios[key];
                  setScenario(key);
                  setValues({ quantity, price, discount, vat });
                }}>
                  {scenarios[key].name[lang]}
                </button>
              ))}
            </div>
            <div className="fy-ledger-workspace">
              <form className="fy-ledger-inputs" onSubmit={event => event.preventDefault()}>
                {inputs.map(({ key, name, min, max }) => (
                  <label key={key}>{name}
                    <input
                      className="input" type="number" dir="ltr" min={min} max={max} step={key === 'vat' ? 'any' : 1}
                      value={values[key]} onChange={event => {
                        const number = event.currentTarget.valueAsNumber;
                        setValues({ ...values, [key]: Math.min(max, Math.max(min, Number.isFinite(number) ? number : min)) });
                      }}
                    />
                  </label>
                ))}
              </form>
              <section className="fy-ledger-receipt" ref={receiptRef} aria-labelledby="receipt-title">
                <div className="fy-receipt-heading">
                  <Receipt size={23} aria-hidden="true" />
                  <h3 id="receipt-title">{fa ? 'پیش‌نمایش رسید' : 'Receipt preview'}</h3>
                </div>
                <p className="fy-receipt-item" key={scenario}>{scenarios[scenario].item[lang]}</p>
                <dl className="fy-receipt-lines">
                  <div><dt>{fa ? 'جمع کالا' : 'Subtotal'}</dt><dd>{money(totals.subtotalRial)}</dd></div>
                  <div><dt>{fa ? 'تخفیف اعمال‌شده' : 'Applied discount'}</dt><dd>{money(totals.discountRial)}</dd></div>
                  <div><dt>{fa ? 'مالیات' : 'VAT'}</dt><dd>{money(totals.vatRial)}</dd></div>
                </dl>
                <output className="fy-receipt-total" key={totals.totalRial} aria-live="polite">
                  <span>{fa ? 'قابل پرداخت' : 'Total payable'}</span>
                  <strong>{money(totals.totalRial)}</strong>
                </output>
              </section>
            </div>
          </div>
        </div>
      </section>

      <section className="fy-wrap fy-ledger-workflow" aria-labelledby="workflow-title">
        <h2 id="workflow-title">{fa ? 'مسیر یک فروش در فاکتوریار' : 'Follow a sale through FaktorYar'}</h2>
        <div className="fy-ledger-steps">
          <article><Package size={27} aria-hidden="true" /><h3>{fa ? 'کالا را ثبت کنید' : 'Build your inventory'}</h3><p>{fa ? 'قیمت خرید و فروش، شناسه و حد هشدار موجودی را تنظیم کنید.' : 'Track SKU, stock, purchase price and selling price. Set low-stock thresholds.'}</p></article>
          <article><FileText size={27} aria-hidden="true" /><h3>{fa ? 'فاکتور صادر کنید' : 'Issue an invoice'}</h3><p>{fa ? 'پیش‌فاکتور یا فاکتور چاپی بسازید. صدور فاکتور، موجودی را به‌روزرسانی می‌کند.' : 'Build a quotation or printable invoice. Issuing an invoice updates inventory.'}</p></article>
          <article><TrendingUp size={27} aria-hidden="true" /><h3>{fa ? 'حساب‌ها را ببندید' : 'Review the books'}</h3><p>{fa ? 'درآمد وصول‌شده، مطالبات و هزینه‌ها را بررسی کنید و CSV بگیرید.' : 'Review collected revenue, open receivables and expenses. Export reports to CSV.'}</p></article>
        </div>
        <div className="fy-ledger-links">
          <button className="btn primary" type="button" onClick={() => {
            if (isDemoData) return onOpenApp('/app/invoices');
            protect('demo', () => { loadDemoData(); onOpenApp('/app/invoices'); });
          }}>
            {fa ? 'اجرای برنامه با داده نمونه' : 'Run the app with sample data'}
          </button>
          <a href="https://github.com/mrzroot/faktoryar">{fa ? 'کد و مستندات در گیت‌هاب' : 'Source and documentation on GitHub'} <Arrow size={15} aria-hidden="true" /></a>
        </div>
      </section>
    </main>
  );
}
