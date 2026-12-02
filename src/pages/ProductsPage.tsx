import { useDataProtection } from '../components/DataProtection';
import { useMemo, useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { validateProduct } from '../lib/calculations';
import { t } from '../lib/i18n';
import { formatCurrency, formatNumber } from '../lib/jalali';
import { useAppStore } from '../store/useAppStore';
import type { Product } from '../types';

export function ProductsPage() {
  const protect = useDataProtection();
  const { lang, currency, products, addProduct, updateProduct, deleteProduct } = useAppStore();
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('عمومی');
  const [unit, setUnit] = useState('عدد');
  const [priceDisplay, setPriceDisplay] = useState('0');
  const [costDisplay, setCostDisplay] = useState('0');
  const [stock, setStock] = useState('10');
  const [minStock, setMinStock] = useState('3');

  const factor = currency === 'toman' ? 10 : 1;

  const resetForm = () => {
    setEditingId(null);
    setSku('');
    setName('');
    setCategory(lang === 'fa' ? 'عمومی' : 'General');
    setUnit(lang === 'fa' ? 'عدد' : 'pcs');
    setPriceDisplay('0');
    setCostDisplay('0');
    setStock('10');
    setMinStock('3');
    setError(null);
    setShowForm(false);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setSku(p.sku);
    setName(p.name);
    setCategory(p.category);
    setUnit(p.unit);
    setPriceDisplay(String(Math.round(p.priceRial / factor)));
    setCostDisplay(String(Math.round(p.costRial / factor)));
    setStock(String(p.stock));
    setMinStock(String(p.minStock));
    setError(null);
    setShowForm(true);
  };

  const handleSave = (ev: React.FormEvent) => {
    ev.preventDefault();
    const payload = {
      sku: sku.trim() || `SKU-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      category: category.trim() || '-',
      unit: unit.trim() || '-',
      priceRial: Math.round(Number(priceDisplay || 0) * factor),
      costRial: Math.round(Number(costDisplay || 0) * factor),
      stock: Number(stock || 0),
      minStock: Number(minStock || 0),
    };
    const err = validateProduct(payload, lang);
    if (err) {
      setError(err);
      return;
    }
    if (editingId) {
      updateProduct(editingId, payload);
    } else {
      addProduct(payload);
    }
    resetForm();
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (lowOnly && p.stock > p.minStock) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, lowOnly]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 1 }}>
          <input
            className="input"
            style={{ maxWidth: 280 }}
            placeholder={t(lang, 'searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className={`btn ${!lowOnly ? 'gold' : ''}`} onClick={() => setLowOnly(false)}>{t(lang, 'all')}</button>
          <button className={`btn ${lowOnly ? 'gold' : ''}`} onClick={() => setLowOnly(true)}>{t(lang, 'lowOnly')}</button>
        </div>
        <button className="btn primary" onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus size={16} /> {t(lang, 'addProduct')}
        </button>
      </div>

      {showForm && (
        <form className="card" onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <strong>{editingId ? t(lang, 'edit') : t(lang, 'addProduct')}</strong>
          {error && <div className="error-box">{error}</div>}
          <div className="grid-4">
            <div className="field">
              <label>{lang === 'fa' ? 'نام کالا / خدمت *' : 'Name *'}</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'fa' ? 'کد کالا (SKU)' : 'SKU'}</label>
              <input className="input" value={sku} onChange={(e) => setSku(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'fa' ? 'دسته‌بندی' : 'Category'}</label>
              <input className="input" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'fa' ? 'واحد' : 'Unit'}</label>
              <input className="input" value={unit} onChange={(e) => setUnit(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'fa' ? `قیمت فروش (${t(lang, currency)})` : `Sell Price (${t(lang, currency)})`}</label>
              <input className="input" type="number" min={0} value={priceDisplay} onChange={(e) => setPriceDisplay(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'fa' ? `قیمت خرید (${t(lang, currency)})` : `Cost (${t(lang, currency)})`}</label>
              <input className="input" type="number" min={0} value={costDisplay} onChange={(e) => setCostDisplay(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'fa' ? 'موجودی فعلی' : 'Stock'}</label>
              <input className="input" type="number" min={0} value={stock} onChange={(e) => setStock(e.target.value)} />
            </div>
            <div className="field">
              <label>{lang === 'fa' ? 'حداقل هشدار' : 'Min Alert'}</label>
              <input className="input" type="number" min={0} value={minStock} onChange={(e) => setMinStock(e.target.value)} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="submit" className="btn primary">{t(lang, 'save')}</button>
            <button type="button" className="btn" onClick={resetForm}>{t(lang, 'cancel')}</button>
          </div>
        </form>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th>{lang === 'fa' ? 'نام' : 'Name'}</th>
              <th>{lang === 'fa' ? 'دسته' : 'Category'}</th>
              <th>{lang === 'fa' ? 'قیمت فروش' : 'Price'}</th>
              <th>{lang === 'fa' ? 'موجودی' : 'Stock'}</th>
              <th>{lang === 'fa' ? 'عملیات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)' }}>{t(lang, 'emptyTitle')}</td></tr>
            ) : filtered.map((p) => (
              <tr key={p.id}>
                <td style={{ fontFamily: 'var(--mono)', fontSize: 12 }}>{p.sku}</td>
                <td style={{ fontWeight: 700 }}>{p.name}</td>
                <td>{p.category}</td>
                <td>{formatCurrency(p.priceRial, currency, lang)}</td>
                <td>
                  <span className={`badge ${p.stock <= p.minStock ? 'err' : 'ok'}`}>
                    {formatNumber(p.stock, lang)} {p.unit}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn sm" aria-label={t(lang, 'edit')} onClick={() => openEdit(p)}><Pencil size={13} /></button>
                    <button className="btn sm danger" aria-label={t(lang, 'delete')} onClick={() => protect('delete', () => deleteProduct(p.id))}><Trash2 size={13} /></button>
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
