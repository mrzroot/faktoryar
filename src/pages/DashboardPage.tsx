import { useDataProtection } from '../components/DataProtection';
import { AlertTriangle, ArrowUpRight, Database } from 'lucide-react';
import { calculateInvoiceTotals, calculateProfitAndLoss, getLowStockProducts } from '../lib/calculations';
import { t } from '../lib/i18n';
import { formatCurrency, formatJalaliDate, formatNumber } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';

interface Props {
  onNavigate: (tab: string) => void;
}

export function DashboardPage({ onNavigate }: Props) {
  const protect = useDataProtection();
  const { lang, currency, products, invoices, expenses, loadDemoData } = useAppStore();
  const isEmpty = !products.length && !invoices.length && !expenses.length;

  const pnl = calculateProfitAndLoss(invoices, expenses);
  const lowStock = getLowStockProducts(products);
  const maxBar = Math.max(1, ...pnl.monthlySeries.flatMap((m) => [m.revenueRial, m.expenseRial]));

  if (isEmpty) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
        <Database size={34} color="var(--gold)" style={{ marginBottom: 10 }} />
        <h2 style={{ margin: '0 0 8px' }}>{t(lang, 'emptyTitle')}</h2>
        <p style={{ color: 'var(--muted)', maxWidth: '48ch', margin: '0 auto 20px' }}>{t(lang, 'emptyDesc')}</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn gold" onClick={() => protect('demo', loadDemoData)}>{t(lang, 'loadDemo')}</button>
          <button className="btn primary" onClick={() => onNavigate('products')}>{t(lang, 'addProduct')}</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div className="grid-4">
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 700 }}>{t(lang, 'revenue')}</div>
          <div style={{ fontSize: 21, fontWeight: 900, color: 'var(--emerald)', marginTop: 6 }}>
            {formatCurrency(pnl.totalRevenueRial, currency, lang)}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 700 }}>{t(lang, 'unpaid')}</div>
          <div style={{ fontSize: 21, fontWeight: 900, color: 'var(--gold)', marginTop: 6 }}>
            {formatCurrency(pnl.unpaidReceivablesRial, currency, lang)}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 700 }}>{t(lang, 'expenses')}</div>
          <div style={{ fontSize: 21, fontWeight: 900, color: 'var(--terra)', marginTop: 6 }}>
            {formatCurrency(pnl.totalExpensesRial, currency, lang)}
          </div>
        </div>
        <div className="card">
          <div style={{ fontSize: 12.5, color: 'var(--muted)', fontWeight: 700 }}>{t(lang, 'netProfit')}</div>
          <div
            style={{
              fontSize: 21,
              fontWeight: 900,
              color: pnl.netProfitRial >= 0 ? 'var(--emerald)' : 'var(--red)',
              marginTop: 6,
            }}
          >
            {formatCurrency(pnl.netProfitRial, currency, lang)}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <strong>{t(lang, 'monthlyChart')}</strong>
            <button className="btn sm" onClick={() => onNavigate('reports')}>
              {t(lang, 'navReports')} <ArrowUpRight size={14} />
            </button>
          </div>
          {pnl.monthlySeries.length === 0 ? (
            <p style={{ color: 'var(--muted)', fontSize: 13 }}>{t(lang, 'emptyTitle')}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {pnl.monthlySeries.map((m) => (
                <div key={m.key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                    <span>{lang === 'fa' ? m.labelFa : m.labelEn}</span>
                    <span style={{ color: 'var(--muted)' }}>
                      +{formatCurrency(m.revenueRial, currency, lang)} / -{formatCurrency(m.expenseRial, currency, lang)}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(m.revenueRial / maxBar) * 100}%`, background: 'var(--emerald)' }} />
                    </div>
                    <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${(m.expenseRial / maxBar) * 100}%`, background: 'var(--terra)' }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <AlertTriangle size={16} color="var(--gold)" />
              {t(lang, 'lowStock')}
            </strong>
            <button className="btn sm" onClick={() => onNavigate('products')}>{t(lang, 'navProducts')}</button>
          </div>
          {lowStock.length === 0 ? (
            <p style={{ color: 'var(--emerald)', fontSize: 13.5, margin: 0 }}>{t(lang, 'noLowStock')}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {lowStock.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px 10px',
                    borderRadius: 8,
                    background: 'var(--bg-soft)',
                    fontSize: 13,
                  }}
                >
                  <span>{p.name}</span>
                  <span className="badge err">
                    {formatNumber(p.stock, lang)} / {formatNumber(p.minStock, lang)} {p.unit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <strong>{t(lang, 'recentInvoices')}</strong>
          <button className="btn sm primary" onClick={() => onNavigate('invoices')}>{t(lang, 'newInvoice')}</button>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>{t(lang, 'navCustomers')}</th>
                <th>{lang === 'fa' ? 'تاریخ' : 'Date'}</th>
                <th>{lang === 'fa' ? 'مبلغ' : 'Total'}</th>
                <th>{lang === 'fa' ? 'وضعیت' : 'Status'}</th>
              </tr>
            </thead>
            <tbody>
              {invoices.slice(0, 5).map((inv) => {
                const tot = calculateInvoiceTotals(inv.items, inv.discountRial, inv.vatPercent);
                return (
                  <tr key={inv.id}>
                    <td style={{ fontFamily: 'var(--mono)' }}>{inv.number}</td>
                    <td>{inv.customerName}</td>
                    <td>{formatJalaliDate(inv.dateISO, lang)}</td>
                    <td>{formatCurrency(tot.totalRial, currency, lang)}</td>
                    <td>
                      <span className={`badge ${inv.status === 'paid' ? 'ok' : inv.status === 'unpaid' ? 'warn' : ''}`}>
                        {inv.status === 'paid' ? t(lang, 'paid') : inv.status === 'unpaid' ? t(lang, 'unpaidSt') : t(lang, 'quotation')}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
