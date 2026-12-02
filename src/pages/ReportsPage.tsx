import { Download } from 'lucide-react';
import { calculateInvoiceTotals, calculateProfitAndLoss } from '../lib/calculations';
import { t } from '../lib/i18n';
import { formatCurrency } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';

export function ReportsPage() {
  const { lang, currency, invoices, expenses } = useAppStore();
  const pnl = calculateProfitAndLoss(invoices, expenses);

  const byCategory = new Map<string, number>();
  for (const e of expenses) {
    byCategory.set(e.category, (byCategory.get(e.category) ?? 0) + e.amountRial);
  }

  const downloadCsv = () => {
    const lines = ['type,date,title,status,amount_rial'];
    for (const inv of invoices) {
      const tot = calculateInvoiceTotals(inv.items, inv.discountRial, inv.vatPercent).totalRial;
      lines.push(`invoice,${inv.dateISO},"${inv.number} - ${inv.customerName.replace(/"/g, '""')}",${inv.status},${tot}`);
    }
    for (const exp of expenses) {
      lines.push(`expense,${exp.dateISO},"${exp.title.replace(/"/g, '""')}",${exp.category},-${exp.amountRial}`);
    }
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faktoryar-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <h2 style={{ margin: 0 }}>{t(lang, 'navReports')}</h2>
        <button className="btn primary" onClick={downloadCsv}><Download size={15} /> {t(lang, 'exportCsv')}</button>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ marginTop: 0 }}>{lang === 'fa' ? 'خلاصه سود و زیان' : 'Profit & Loss Summary'}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14.5 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{t(lang, 'revenue')}</span><strong style={{ color: 'var(--emerald)' }}>{formatCurrency(pnl.totalRevenueRial, currency, lang)}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{t(lang, 'unpaid')}</span><strong style={{ color: 'var(--gold-text)' }}>{formatCurrency(pnl.unpaidReceivablesRial, currency, lang)}</strong></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{t(lang, 'expenses')}</span><strong style={{ color: 'var(--terra)' }}>{formatCurrency(pnl.totalExpensesRial, currency, lang)}</strong></div>
            <hr style={{ width: '100%', border: 0, borderTop: '1px solid var(--line)' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 17 }}><span>{t(lang, 'netProfit')}</span><strong>{formatCurrency(pnl.netProfitRial, currency, lang)}</strong></div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>{lang === 'fa' ? 'تفکیک هزینه‌ها بر اساس دسته' : 'Expenses by Category'}</h3>
          {byCategory.size === 0 ? (
            <p style={{ color: 'var(--muted)' }}>{t(lang, 'emptyTitle')}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Array.from(byCategory.entries()).map(([cat, amt]) => (
                <div key={cat} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                  <span>{cat}</span>
                  <strong>{formatCurrency(amt, currency, lang)}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
