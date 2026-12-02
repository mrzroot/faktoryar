import { useDataProtection } from '../components/DataProtection';
import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { calculateInvoiceTotals, validateCustomer } from '../lib/calculations';
import { t } from '../lib/i18n';
import { formatCurrency } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';
import type { Customer } from '../types';

export function CustomersPage() {
  const protect = useDataProtection();
  const { lang, currency, customers, invoices, addCustomer, updateCustomer, deleteCustomer } = useAppStore();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');

  const reset = () => {
    setEditingId(null);
    setName(''); setPhone(''); setEmail(''); setAddress(''); setNotes('');
    setError(null);
    setShowForm(false);
  };

  const openEdit = (c: Customer) => {
    setEditingId(c.id);
    setName(c.name); setPhone(c.phone); setEmail(c.email); setAddress(c.address); setNotes(c.notes);
    setError(null);
    setShowForm(true);
  };

  const handleSave = (ev: React.FormEvent) => {
    ev.preventDefault();
    const payload = { name: name.trim(), phone: phone.trim(), email: email.trim(), address: address.trim(), notes: notes.trim() };
    const err = validateCustomer(payload, lang);
    if (err) { setError(err); return; }
    if (editingId) updateCustomer(editingId, payload);
    else addCustomer(payload);
    reset();
  };

  const customerTotals = useMemo(() => {
    const map = new Map<string, number>();
    for (const inv of invoices) {
      if (inv.status === 'quotation') continue;
      const tot = calculateInvoiceTotals(inv.items, inv.discountRial, inv.vatPercent).totalRial;
      map.set(inv.customerId, (map.get(inv.customerId) ?? 0) + tot);
    }
    return map;
  }, [invoices]);

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return !q || c.name.toLowerCase().includes(q) || c.phone.includes(q);
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
        <input className="input" style={{ maxWidth: 300 }} placeholder={t(lang, 'searchPlaceholder')} value={search} onChange={(e) => setSearch(e.target.value)} />
        <button className="btn primary" onClick={() => { reset(); setShowForm(true); }}><Plus size={16} /> {t(lang, 'addCustomer')}</button>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <strong>{editingId ? t(lang, 'edit') : t(lang, 'addCustomer')}</strong>
          {error && <div className="error-box">{error}</div>}
          <div className="grid-2">
            <div className="field"><label>{lang === 'fa' ? 'نام مشتری *' : 'Name *'}</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'تلفن' : 'Phone'}</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'ایمیل' : 'Email'}</label><input className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div className="field"><label>{lang === 'fa' ? 'آدرس' : 'Address'}</label><input className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
          </div>
          <div className="field"><label>{lang === 'fa' ? 'یادداشت' : 'Notes'}</label><input className="input" value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn primary">{t(lang, 'save')}</button>
            <button type="button" className="btn" onClick={reset}>{t(lang, 'cancel')}</button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{lang === 'fa' ? 'نام' : 'Name'}</th>
              <th>{lang === 'fa' ? 'تلفن' : 'Phone'}</th>
              <th>{lang === 'fa' ? 'آدرس' : 'Address'}</th>
              <th>{lang === 'fa' ? 'جمع خرید' : 'Total Billed'}</th>
              <th>{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)' }}>{t(lang, 'emptyTitle')}</td></tr>
            ) : filtered.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 700 }}>{c.name}</td>
                <td style={{ fontFamily: 'var(--mono)' }}>{c.phone || '-'}</td>
                <td>{c.address || '-'}</td>
                <td>{formatCurrency(customerTotals.get(c.id) ?? 0, currency, lang)}</td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn sm" onClick={() => openEdit(c)}><Pencil size={13} /></button>
                    <button className="btn sm danger" aria-label={t(lang, 'delete')} onClick={() => protect('delete', () => deleteCustomer(c.id))}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
