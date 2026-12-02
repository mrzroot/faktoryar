import { useDataProtection } from '../components/DataProtection';
import { useState } from 'react';
import { ArrowLeft, ArrowRight, Calculator, Database, Printer, ShieldCheck } from 'lucide-react';
import { HeroLedger3D } from '../components/HeroLedger3D';
import { calculateInvoiceTotals } from '../lib/calculations';
import { formatCurrency } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';

interface Props {
  onOpenApp: (route?: string) => void;
}

export function LandingPage({ onOpenApp }: Props) {
  const protect = useDataProtection();
  const { lang, currency, loadDemoData, isDemoData } = useAppStore();
  const [qty, setQty] = useState(5);
  const [priceToman, setPriceToman] = useState(420000);
  const [discountToman, setDiscountToman] = useState(100000);
  const [vatPct, setVatPct] = useState(10);

  const totals = calculateInvoiceTotals(
    [{ quantity: qty, unitPriceRial: priceToman * 10 }],
    discountToman * 10,
    vatPct,
  );

  const Arrow = lang === 'fa' ? ArrowLeft : ArrowRight;

  return (
    <main className="fy-wrap" style={{ paddingBottom: 60 }}>
      {/* Hero */}
      <section
        style={{
          padding: '44px 0 36px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: 32,
          alignItems: 'center',
        }}
      >
        <div>
          <span className="badge warn" style={{ marginBottom: 14 }}>
            {lang === 'fa' ? 'آفلاین · تقویم شمسی · ریال و تومان' : 'Offline-First · Jalali Calendar · Rial & Toman'}
          </span>
          <h1 style={{ fontSize: 'clamp(28px, 4.2vw, 44px)', lineHeight: 1.2, margin: '0 0 14px', fontWeight: 900 }}>
            {lang === 'fa'
              ? 'حساب‌وکتاب کسب‌وکار و صدور فاکتور چاپی بدون اینترنت و اشتراک ماهانه'
              : 'Persian-first business, inventory & printable invoice ledger — completely offline'}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: 16, margin: '0 0 22px', maxWidth: '54ch' }}>
            {lang === 'fa'
              ? 'فاکتوریار برای فریلنسرها، مغازه‌ها و کارگاه‌های ایرانی ساخته شده است: انبارداری، مشتریان، پیش‌فاکتور و فاکتور رسمی چاپی، ثبت هزینه و گزارش سود و زیان — با ذخیره امن در IndexedDB مرورگر شما.'
              : 'Built for freelancers, shops, and small workshops: manage inventory, customers, quotations, printable invoices, expenses, and P&L statements directly inside IndexedDB.'}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button className="btn primary" onClick={() => onOpenApp('/app/dashboard')}>
              <span>{lang === 'fa' ? 'ورود به اپلیکیشن' : 'Launch App'}</span>
              <Arrow size={16} />
            </button>
            <button
              className="btn gold"
              onClick={() => {
                if (isDemoData) return onOpenApp('/app/invoices');
                protect('demo', () => {
                  loadDemoData();
                  onOpenApp('/app/invoices');
                });
              }}
            >
              {lang === 'fa' ? 'باز کردن با داده نمونه' : 'Try With Demo Data'}
            </button>
            <a className="btn" href="https://github.com/mrzroot/faktoryar" target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>

        <HeroLedger3D />
      </section>

      {/* Live Interactive Mini-Invoice Calculator */}
      <section className="card" style={{ marginTop: 12, marginBottom: 34 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 16 }}>
            <Calculator size={18} color="var(--gold)" />
            <span>{lang === 'fa' ? 'محاسبه‌گر زنده فاکتور (همان موتور محاسباتی برنامه)' : 'Live Invoice Engine Preview'}</span>
          </div>
          <span className="badge ok">{lang === 'fa' ? 'محاسبه دقیق ریال/تومان + مالیات' : 'Exact Rial/Toman + VAT'}</span>
        </div>

        <div className="grid-4">
          <div className="field">
            <label>{lang === 'fa' ? 'تعداد' : 'Quantity'}</label>
            <input className="input" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value)))} />
          </div>
          <div className="field">
            <label>{lang === 'fa' ? 'فی واحد (تومان)' : 'Unit Price (Toman)'}</label>
            <input className="input" type="number" min={0} value={priceToman} onChange={(e) => setPriceToman(Math.max(0, Number(e.target.value)))} />
          </div>
          <div className="field">
            <label>{lang === 'fa' ? 'تخفیف (تومان)' : 'Discount (Toman)'}</label>
            <input className="input" type="number" min={0} value={discountToman} onChange={(e) => setDiscountToman(Math.max(0, Number(e.target.value)))} />
          </div>
          <div className="field">
            <label>{lang === 'fa' ? 'مالیات ارزش‌افزوده (%)' : 'VAT (%)'}</label>
            <input className="input" type="number" min={0} max={100} value={vatPct} onChange={(e) => setVatPct(Math.min(100, Math.max(0, Number(e.target.value))))} />
          </div>
        </div>

        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: '1px dashed var(--line)',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 14,
            fontSize: 14,
          }}
        >
          <span>{lang === 'fa' ? 'جمع کل:' : 'Subtotal:'} <strong>{formatCurrency(totals.subtotalRial, currency, lang)}</strong></span>
          <span>{lang === 'fa' ? 'مالیات:' : 'VAT:'} <strong>{formatCurrency(totals.vatRial, currency, lang)}</strong></span>
          <span style={{ color: 'var(--emerald)', fontWeight: 900, fontSize: 16 }}>
            {lang === 'fa' ? 'قابل پرداخت:' : 'Total Payable:'} {formatCurrency(totals.totalRial, currency, lang)}
          </span>
        </div>
      </section>

      {/* Architecture & Capabilities */}
      <section className="grid-3">
        <article className="card">
          <Database size={22} color="var(--gold)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'ذخیره محلی IndexedDB + بکاپ' : 'Local IndexedDB + JSON Backup'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa'
              ? 'اطلاعات روی دستگاه شما می‌ماند، بدون نیاز به اینترنت کار می‌کند و هر لحظه فایل پشتیبان JSON می‌گیرید.'
              : 'All business records stay on your device, work completely offline, and export/restore cleanly as validated JSON.'}
          </p>
        </article>
        <article className="card">
          <Printer size={22} color="var(--terra)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'فاکتور چاپی رسمی + کسر خودکار انبار' : 'Printable Persian Invoices + Auto Stock'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa'
              ? 'صدور پیش‌فاکتور و فاکتور با مشخصات فروشگاه، تاریخ شمسی و کسر خودکار موجودی کالا به محض صدور.'
              : 'Issue quotations or invoices with Jalali dates, print-ready layout, and automatic inventory deduction.'}
          </p>
        </article>
        <article className="card">
          <ShieldCheck size={22} color="var(--emerald)" />
          <h3 style={{ margin: '10px 0 6px' }}>{lang === 'fa' ? 'سود و زیان و هشدار کمبود کالا' : 'Real P&L Reports & Low-Stock Alerts'}</h3>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {lang === 'fa'
              ? 'محاسبه واقعی درآمد وصول‌شده، مطالبات باز، هزینه‌ها، سود خالص ماهانه و خروجی CSV.'
              : 'Track collected revenue, unpaid receivables, categorized expenses, monthly charts, and CSV exports.'}
          </p>
        </article>
      </section>

      <footer style={{ marginTop: 42, paddingTop: 18, borderTop: '1px solid var(--line)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, color: 'var(--muted)', fontSize: 13 }}>
        <span>FaktorYar (فاکتوریار) · MIT License · Mohammadreza Zare (mrzroot)</span>
        <a href="https://github.com/mrzroot/faktoryar" target="_blank" rel="noreferrer">github.com/mrzroot/faktoryar</a>
      </footer>
    </main>
  );
}
