import { useDataProtection } from '../components/DataProtection';
import { useState } from 'react';
import { Plus, Printer, Trash2 } from 'lucide-react';
import { calculateInvoiceTotals, validateInvoice } from '../lib/calculations';
import { t } from '../lib/i18n';
import { formatCurrency, formatJalaliDate, formatNumber, todayISO } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';
import type { Invoice, InvoiceItem, InvoiceStatus } from '../types';

export function InvoicesPage() {
  const protect = useDataProtection();
  const { lang, currency, invoices, products, customers, shopProfile, addInvoice, updateInvoiceStatus, deleteInvoice } = useAppStore();
  const [filter, setFilter] = useState<'all' | InvoiceStatus>('all');
  const [search, setSearch] = useState('');
  const [showBuilder, setShowBuilder] = useState(false);
  const [printInv, setPrintInv] = useState<Invoice | null>(null);
  const [error, setError] = useState<string | null>(null);

  const factor = currency === 'toman' ? 10 : 1;

  const [customerId, setCustomerId] = useState('');
  const [customCustomer, setCustomCustomer] = useState('');
  const [status, setStatus] = useState<InvoiceStatus>('paid');
  const [dateISO, setDateISO] = useState(todayISO());
  const [discountDisplay, setDiscountDisplay] = useState('0');
  const [vatPercent, setVatPercent] = useState('10');
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: 'row-1', title: '', quantity: 1, unitPriceRial: 0 },
  ]);

  const addLine = () => {
    setItems((prev) => [...prev, { id: `row-${Date.now()}`, title: '', quantity: 1, unitPriceRial: 0 }]);
  };

  const pickProduct = (rowId: string, prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    setItems((prev) =>
      prev.map((it) =>
        it.id === rowId
          ? prod
            ? { ...it, productId: prod.id, title: prod.name, unitPriceRial: prod.priceRial }
            : { ...it, productId: undefined }
          : it,
      ),
    );
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const chosenCust = customers.find((c) => c.id === customerId);
    const customerName = chosenCust ? chosenCust.name : customCustomer.trim();
    const vatNum = Number(vatPercent || 0);
    const err = validateInvoice({ customerName, items, vatPercent: vatNum }, lang);
    if (err) { setError(err); return; }

    addInvoice({
      number: `${status === 'quotation' ? 'QT' : 'FY'}-${Date.now().toString().slice(-5)}`,
      kind: status === 'quotation' ? 'quotation' : 'invoice',
      status,
      customerId: chosenCust?.id ?? 'walkin',
      customerName,
      dateISO,
      dueDateISO: dateISO,
      items,
      discountRial: Math.round(Number(discountDisplay || 0) * factor),
      vatPercent: vatNum,
      notes: notes.trim(),
    });
    setShowBuilder(false);
    setError(null);
    setItems([{ id: 'row-1', title: '', quantity: 1, unitPriceRial: 0 }]);
    setCustomCustomer('');
  };

  const previewTotals = calculateInvoiceTotals(items, Number(discountDisplay || 0) * factor, Number(vatPercent || 0));

  const filtered = invoices.filter((inv) => {
    if (filter !== 'all' && inv.status !== filter) return false;
    const q = search.trim().toLowerCase();
    return !q || inv.number.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
          <input className="input" style={{ maxWidth: 210 }} placeholder={t(lang, 'searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
          {(['all', 'paid', 'unpaid', 'quotation'] as const).map((f) => (
            <button key={f} className={`btn sm ${filter === f ? 'gold' : ''}`} style={{ whiteSpace: 'nowrap' }} onClick={() => setFilter(f)}>
              {f === 'all' ? t(lang, 'all') : f === 'paid' ? t(lang, 'paid') : f === 'unpaid' ? t(lang, 'unpaidSt') : t(lang, 'quotation')}
            </button>
          ))}
        </div>
        <button className="btn primary" style={{ whiteSpace: 'nowrap', flexShrink: 0 }} onClick={() => setShowBuilder(!showBuilder)}><Plus size={16} /> {t(lang, 'newInvoice')}</button>
      </div>

      {showBuilder && (
        <form className="card" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <strong>{t(lang, 'newInvoice')}</strong>
          {error && <div className="error-box">{error}</div>}
          <div className="grid-4">
            <div className="field">
              <label>{lang === 'fa' ? 'انتخاب مشتری' : 'Customer'}</label>
              <select className="select" value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">{lang === 'fa' ? '— مشتری متفرقه —' : '— Walk-in / Custom —'}</option>
                {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            {!customerId && (
              <div className="field">
                <label>{lang === 'fa' ? 'نام مشتری *' : 'Customer Name *'}</label>
                <input className="input" value={customCustomer} onChange={(e) => setCustomCustomer(e.target.value)} />
              </div>
            )}
            <div className="field">
              <label>{lang === 'fa' ? 'نوع / وضعیت' : 'Type / Status'}</label>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value as InvoiceStatus)}>
                <option value="paid">{t(lang, 'paid')}</option>
                <option value="unpaid">{t(lang, 'unpaidSt')}</option>
                <option value="quotation">{t(lang, 'quotation')}</option>
              </select>
            </div>
            <div className="field">
              <label>{lang === 'fa' ? 'تاریخ (میلادی برای تبدیل به شمسی)' : 'Date (ISO)'}</label>
              <input className="input" type="date" value={dateISO} onChange={(e) => setDateISO(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {items.map((it) => (
              <div key={it.id} className="grid-4" style={{ alignItems: 'end', background: 'var(--bg-soft)', padding: 10, borderRadius: 8 }}>
                <div className="field">
                  <label>{lang === 'fa' ? 'انتخاب از انبار' : 'From Inventory'}</label>
                  <select className="select" value={it.productId ?? ''} onChange={(e) => pickProduct(it.id, e.target.value)}>
                    <option value="">{lang === 'fa' ? '— ردیف آزاد —' : '— Custom line —'}</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>{lang === 'fa' ? 'شرح کالا / خدمت *' : 'Description *'}</label>
                  <input className="input" value={it.title} onChange={(e) => setItems((prev) => prev.map((r) => (r.id === it.id ? { ...r, title: e.target.value } : r)))} />
                </div>
                <div className="field">
                  <label>{lang === 'fa' ? 'تعداد' : 'Qty'}</label>
                  <input className="input" type="number" min={1} value={it.quantity} onChange={(e) => setItems((prev) => prev.map((r) => (r.id === it.id ? { ...r, quantity: Number(e.target.value) } : r)))} />
                </div>
                <div className="field">
                  <label>{lang === 'fa' ? `فی (${t(lang, currency)})` : `Price (${t(lang, currency)})`}</label>
                  <input
                    className="input"
                    type="number"
                    min={0}
                    value={Math.round(it.unitPriceRial / factor)}
                    onChange={(e) => setItems((prev) => prev.map((r) => (r.id === it.id ? { ...r, unitPriceRial: Math.round(Number(e.target.value) * factor) } : r)))}
                  />
                </div>
              </div>
            ))}
            <div>
              <button type="button" className="btn sm" onClick={addLine}><Plus size={14} /> {lang === 'fa' ? 'افزودن ردیف' : 'Add Line'}</button>
            </div>
          </div>

          <div className="grid-3">
            <div className="field"><label>{lang === 'fa' ? `تخفیف (${t(lang, currency)})` : 'Discount'}</label><input className="input" type="number" min={0} value={discountDisplay} onChange={(e) => setDiscountDisplay(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'مالیات (%)' : 'VAT (%)'}</label><input className="input" type="number" min={0} max={100} value={vatPercent} onChange={(e) => setVatPercent(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'توضیحات' : 'Notes'}</label><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
            <strong>{lang === 'fa' ? 'جمع قابل پرداخت:' : 'Payable Total:'} {formatCurrency(previewTotals.totalRial, currency, lang)}</strong>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn primary">{t(lang, 'save')}</button>
              <button type="button" className="btn" onClick={() => setShowBuilder(false)}>{t(lang, 'cancel')}</button>
            </div>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>{lang === 'fa' ? 'مشتری' : 'Customer'}</th>
              <th>{lang === 'fa' ? 'تاریخ شمسی' : 'Jalali Date'}</th>
              <th>{lang === 'fa' ? 'مبلغ کل' : 'Total'}</th>
              <th>{lang === 'fa' ? 'وضعیت' : 'Status'}</th>
              <th>{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>{t(lang, 'emptyTitle')}</td></tr>
            ) : filtered.map((inv) => {
              const tot = calculateInvoiceTotals(inv.items, inv.discountRial, inv.vatPercent);
              return (
                <tr key={inv.id}>
                  <td style={{ fontFamily: 'var(--mono)' }}>{inv.number}</td>
                  <td style={{ fontWeight: 700 }}>{inv.customerName}</td>
                  <td>{formatJalaliDate(inv.dateISO, lang)}</td>
                  <td>{formatCurrency(tot.totalRial, currency, lang)}</td>
                  <td>
                    <select className="select" style={{ padding: '4px 8px', width: 'auto' }} value={inv.status} onChange={(e) => updateInvoiceStatus(inv.id, e.target.value as InvoiceStatus)}>
                      <option value="paid">{t(lang, 'paid')}</option>
                      <option value="unpaid">{t(lang, 'unpaidSt')}</option>
                      <option value="quotation">{t(lang, 'quotation')}</option>
                    </select>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button className="btn sm" onClick={() => setPrintInv(inv)} title={t(lang, 'print')}><Printer size={13} /></button>
                      <button className="btn sm danger" aria-label={t(lang, 'delete')} onClick={() => protect('delete', () => deleteInvoice(inv.id))}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {printInv && (
        <div className="print-modal-backdrop" onClick={() => setPrintInv(null)}>
          <div className="print-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #111827', paddingBottom: 14, marginBottom: 18 }}>
              <div>
                <h2 style={{ margin: '0 0 4px' }}>{shopProfile.name}</h2>
                <div style={{ fontSize: 12.5, color: '#4b5563' }}>{shopProfile.address} · {shopProfile.phone}</div>
                {shopProfile.economicCode && <div style={{ fontSize: 12, color: '#4b5563' }}>{lang === 'fa' ? 'کد اقتصادی:' : 'Tax ID:'} {shopProfile.economicCode}</div>}
              </div>
              <div style={{ textAlign: 'end' }}>
                <div style={{ fontWeight: 900, fontSize: 18 }}>{printInv.status === 'quotation' ? t(lang, 'quotation') : (lang === 'fa' ? 'فاکتور فروش' : 'INVOICE')}</div>
                <div style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{printInv.number}</div>
                <div style={{ fontSize: 12.5 }}>{formatJalaliDate(printInv.dateISO, lang, true)}</div>
              </div>
            </div>

            <div style={{ marginBottom: 16, fontSize: 14 }}>
              <strong>{lang === 'fa' ? 'خریدار:' : 'Bill To:'}</strong> {printInv.customerName}
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 18 }}>
              <thead>
                <tr style={{ background: '#f3f4f6' }}>
                  <th style={{ padding: 8, border: '1px solid #d1d5db' }}>#</th>
                  <th style={{ padding: 8, border: '1px solid #d1d5db' }}>{lang === 'fa' ? 'شرح' : 'Item'}</th>
                  <th style={{ padding: 8, border: '1px solid #d1d5db' }}>{lang === 'fa' ? 'تعداد' : 'Qty'}</th>
                  <th style={{ padding: 8, border: '1px solid #d1d5db' }}>{lang === 'fa' ? 'فی' : 'Unit'}</th>
                  <th style={{ padding: 8, border: '1px solid #d1d5db' }}>{lang === 'fa' ? 'جمع' : 'Amount'}</th>
                </tr>
              </thead>
              <tbody>
                {printInv.items.map((it, i) => (
                  <tr key={it.id}>
                    <td style={{ padding: 8, border: '1px solid #d1d5db' }}>{formatNumber(i + 1, lang)}</td>
                    <td style={{ padding: 8, border: '1px solid #d1d5db' }}>{it.title}</td>
                    <td style={{ padding: 8, border: '1px solid #d1d5db' }}>{formatNumber(it.quantity, lang)}</td>
                    <td style={{ padding: 8, border: '1px solid #d1d5db' }}>{formatCurrency(it.unitPriceRial, currency, lang)}</td>
                    <td style={{ padding: 8, border: '1px solid #d1d5db' }}>{formatCurrency(it.quantity * it.unitPriceRial, currency, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {(() => {
              const tot = calculateInvoiceTotals(printInv.items, printInv.discountRial, printInv.vatPercent);
              return (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-end', fontSize: 13.5 }}>
                  <div>{lang === 'fa' ? 'جمع کل:' : 'Subtotal:'} {formatCurrency(tot.subtotalRial, currency, lang)}</div>
                  <div>{lang === 'fa' ? 'تخفیف:' : 'Discount:'} {formatCurrency(tot.discountRial, currency, lang)}</div>
                  <div>{lang === 'fa' ? `مالیات (${printInv.vatPercent}%):` : `VAT (${printInv.vatPercent}%):`} {formatCurrency(tot.vatRial, currency, lang)}</div>
                  <div style={{ fontSize: 16, fontWeight: 900, marginTop: 4 }}>{lang === 'fa' ? 'مبلغ نهایی:' : 'Grand Total:'} {formatCurrency(tot.totalRial, currency, lang)}</div>
                </div>
              );
            })()}

            <div className="no-print" style={{ marginTop: 20, display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button className="btn primary" onClick={() => window.print()}><Printer size={15} /> {t(lang, 'print')}</button>
              <button className="btn" onClick={() => setPrintInv(null)}>{t(lang, 'cancel')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
