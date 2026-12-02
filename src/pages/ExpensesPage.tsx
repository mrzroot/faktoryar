import { useDataProtection } from '../components/DataProtection';
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { validateExpense } from '../lib/calculations';
import { t } from '../lib/i18n';
import { formatCurrency, formatJalaliDate, todayISO } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';

export function ExpensesPage() {
  const protect = useDataProtection();
  const { lang, currency, expenses, addExpense, deleteExpense } = useAppStore();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('عمومی');
  const [amountDisplay, setAmountDisplay] = useState('');
  const [dateISO, setDateISO] = useState(todayISO());
  const [error, setError] = useState<string | null>(null);

  const factor = currency === 'toman' ? 10 : 1;

  const handleAdd = (ev: React.FormEvent) => {
    ev.preventDefault();
    const amountRial = Math.round(Number(amountDisplay || 0) * factor);
    const err = validateExpense({ title, amountRial }, lang);
    if (err) { setError(err); return; }
    addExpense({ title: title.trim(), category: category.trim() || '-', amountRial, dateISO, notes: '' });
    setTitle(''); setAmountDisplay(''); setError(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <form className="card" onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <strong>{t(lang, 'addExpense')}</strong>
        {error && <div role="alert" className="error-box">{error}</div>}
        <div className="grid-4">
          <div className="field"><label htmlFor="expense-title">{lang === 'fa' ? 'شرح هزینه *' : 'Title *'}</label><input id="expense-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div className="field"><label htmlFor="expense-category">{lang === 'fa' ? 'دسته‌بندی' : 'Category'}</label><input id="expense-category" className="input" value={category} onChange={(e) => setCategory(e.target.value)} /></div>
          <div className="field"><label htmlFor="expense-amount">{lang === 'fa' ? `مبلغ (${t(lang, currency)}) *` : `Amount (${t(lang, currency)}) *`}</label><input id="expense-amount" className="input" type="number" min={1} value={amountDisplay} onChange={(e) => setAmountDisplay(e.target.value)} /></div>
          <div className="field"><label htmlFor="expense-date">{lang === 'fa' ? 'تاریخ' : 'Date'}</label><input id="expense-date" className="input" type="date" value={dateISO} onChange={(e) => setDateISO(e.target.value)} /></div>
        </div>
        <div><button type="submit" className="btn primary"><Plus size={15} /> {t(lang, 'addExpense')}</button></div>
      </form>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{lang === 'fa' ? 'شرح' : 'Title'}</th>
              <th>{lang === 'fa' ? 'دسته' : 'Category'}</th>
              <th>{lang === 'fa' ? 'تاریخ شمسی' : 'Date'}</th>
              <th>{lang === 'fa' ? 'مبلغ' : 'Amount'}</th>
              <th>{lang === 'fa' ? 'حذف' : 'Delete'}</th>
            </tr>
          </thead>
          <tbody>
            {expenses.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>{t(lang, 'emptyTitle')}</td></tr>
            ) : expenses.map((e) => (
              <tr key={e.id}>
                <td style={{ fontWeight: 700 }}>{e.title}</td>
                <td>{e.category}</td>
                <td>{formatJalaliDate(e.dateISO, lang)}</td>
                <td>{formatCurrency(e.amountRial, currency, lang)}</td>
                <td><button className="btn sm danger" aria-label={t(lang, 'delete')} onClick={() => protect('delete', () => deleteExpense(e.id))}><Trash2 size={13} /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
