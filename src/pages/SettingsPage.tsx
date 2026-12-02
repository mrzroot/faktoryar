import { useState } from 'react';
import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { CurrencyUnit, Lang, ThemeMode } from '../types';

export function SettingsPage() {
  const {
    lang, theme, currency, shopProfile,
    setLang, setTheme, setCurrency, updateShopProfile,
    exportBackup, importBackup, loadDemoData, clearAllData,
  } = useAppStore();

  const [name, setName] = useState(shopProfile.name);
  const [phone, setPhone] = useState(shopProfile.phone);
  const [address, setAddress] = useState(shopProfile.address);
  const [economicCode, setEconomicCode] = useState(shopProfile.economicCode);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const saveProfile = (ev: React.FormEvent) => {
    ev.preventDefault();
    updateShopProfile({ name, phone, address, economicCode });
    setStatusMsg(lang === 'fa' ? 'مشخصات ذخیره شد.' : 'Business profile saved.');
    setErrorMsg(null);
  };

  const handleDownload = () => {
    const json = exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `faktoryar-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackup(text);
      setStatusMsg(lang === 'fa' ? 'نسخه پشتیبان با موفقیت بازیابی شد.' : 'Backup restored successfully.');
      setErrorMsg(null);
    } catch {
      setErrorMsg(lang === 'fa' ? 'فایل پشتیبان نامعتبر یا خراب است.' : 'Invalid or corrupted backup file.');
      setStatusMsg(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {statusMsg && <div className="badge ok" style={{ padding: '10px 14px', borderRadius: 8 }}>{statusMsg}</div>}
      {errorMsg && <div className="error-box">{errorMsg}</div>}

      <form className="card" onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <strong>{t(lang, 'shopSettings')}</strong>
        <div className="grid-2">
          <div className="field"><label>{lang === 'fa' ? 'نام فروشگاه / شخص' : 'Business Name'}</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label>{lang === 'fa' ? 'تلفن' : 'Phone'}</label><input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div className="field"><label>{lang === 'fa' ? 'آدرس' : 'Address'}</label><input className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
          <div className="field"><label>{lang === 'fa' ? 'کد اقتصادی / ملی' : 'Economic / Tax Code'}</label><input className="input" value={economicCode} onChange={(e) => setEconomicCode(e.target.value)} /></div>
        </div>
        <div><button type="submit" className="btn primary">{t(lang, 'save')}</button></div>
      </form>

      <div className="card grid-3">
        <div className="field">
          <label>{lang === 'fa' ? 'زبان' : 'Language'}</label>
          <select className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="fa">فارسی (RTL)</option>
            <option value="en">English (LTR)</option>
          </select>
        </div>
        <div className="field">
          <label>{lang === 'fa' ? 'تم ظاهری' : 'Theme'}</label>
          <select className="select" value={theme} onChange={(e) => setTheme(e.target.value as ThemeMode)}>
            <option value="auto">Auto</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <div className="field">
          <label>{lang === 'fa' ? 'واحد پول نمایش' : 'Display Currency'}</label>
          <select className="select" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyUnit)}>
            <option value="toman">{t(lang, 'toman')}</option>
            <option value="rial">{t(lang, 'rial')}</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button className="btn primary" onClick={handleDownload}><Download size={15} /> {t(lang, 'exportBackup')}</button>
        <label className="btn" style={{ cursor: 'pointer' }}>
          <Upload size={15} /> {t(lang, 'importBackup')}
          <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handleUpload} />
        </label>
        <button className="btn gold" onClick={loadDemoData}><RotateCcw size={15} /> {t(lang, 'loadDemo')}</button>
        <button
          className="btn danger"
          onClick={() => {
            clearAllData();
            setStatusMsg(lang === 'fa' ? 'تمام داده‌ها پاک شدند.' : 'All records cleared.');
          }}
        >
          <Trash2 size={15} /> {t(lang, 'clearData')}
        </button>
      </div>
    </div>
  );
}
