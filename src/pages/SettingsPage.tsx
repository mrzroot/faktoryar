import { downloadBusinessBackup, useDataProtection } from '../components/DataProtection';
import { parseBackupJson } from '../lib/storage';
import { useEffect, useRef, useState } from 'react';
import { Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { t } from '../lib/i18n';
import { useAppStore } from '../store/useAppStore';
import type { CurrencyUnit, Lang, ThemeMode } from '../types';

export function SettingsPage() {
  const protect = useDataProtection();
  const {
    lang, theme, currency, shopProfile,
    setLang, setTheme, setCurrency, updateShopProfile,
    importBackup, loadDemoData, clearAllData,
  } = useAppStore();

  const [name, setName] = useState(shopProfile.name);
  const [phone, setPhone] = useState(shopProfile.phone);
  const [address, setAddress] = useState(shopProfile.address);
  const [economicCode, setEconomicCode] = useState(shopProfile.economicCode);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setName(shopProfile.name);
    setPhone(shopProfile.phone);
    setAddress(shopProfile.address);
    setEconomicCode(shopProfile.economicCode);
  }, [shopProfile]);

  const saveProfile = (ev: React.FormEvent) => {
    ev.preventDefault();
    updateShopProfile({ name, phone, address, economicCode });
    setStatusMsg(lang === 'fa' ? 'مشخصات ذخیره شد.' : 'Business profile saved.');
    setErrorMsg(null);
  };

  const handleUpload = async (ev: React.ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    if (!file) return;
    ev.currentTarget.value = '';
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const text = await file.text();
      parseBackupJson(text);
      protect('restore', () => {
        importBackup(text);
        setStatusMsg(lang === 'fa' ? 'نسخه پشتیبان با موفقیت بازیابی شد.' : 'Backup restored successfully.');
      });
    } catch {
      setErrorMsg(lang === 'fa' ? 'فایل پشتیبان نامعتبر یا خراب است.' : 'Invalid or corrupted backup file.');
      setStatusMsg(null);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {statusMsg && <div role="status" className="badge ok" style={{ padding: '10px 14px', borderRadius: 8 }}>{statusMsg}</div>}
      {errorMsg && <div role="alert" className="error-box">{errorMsg}</div>}

      <form className="card" onSubmit={saveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <strong>{t(lang, 'shopSettings')}</strong>
        <div className="grid-2">
          <div className="field"><label htmlFor="business-name">{lang === 'fa' ? 'نام فروشگاه / شخص' : 'Business Name'}</label><input id="business-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div className="field"><label htmlFor="business-phone">{lang === 'fa' ? 'تلفن' : 'Phone'}</label><input id="business-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
          <div className="field"><label htmlFor="business-address">{lang === 'fa' ? 'آدرس' : 'Address'}</label><input id="business-address" className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></div>
          <div className="field"><label htmlFor="business-economicCode">{lang === 'fa' ? 'کد اقتصادی / ملی' : 'Economic / Tax Code'}</label><input id="business-economicCode" className="input" value={economicCode} onChange={(e) => setEconomicCode(e.target.value)} /></div>
        </div>
        <div><button type="submit" className="btn primary">{t(lang, 'save')}</button></div>
      </form>

      <div className="card grid-3">
        <div className="field">
          <label htmlFor="settings-language">{lang === 'fa' ? 'زبان' : 'Language'}</label>
          <select id="settings-language" className="select" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            <option value="fa">فارسی (RTL)</option>
            <option value="en">English (LTR)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="settings-theme">{lang === 'fa' ? 'پوسته' : 'Theme'}</label>
          <select id="settings-theme" className="select" value={theme} onChange={(e) => setTheme(e.target.value as ThemeMode)}>
            <option value="auto">{lang === 'fa' ? 'پوسته سیستم' : 'System theme'}</option>
            <option value="light">{lang === 'fa' ? 'روشن' : 'Light'}</option>
            <option value="dark">{lang === 'fa' ? 'تیره' : 'Dark'}</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="settings-currency">{lang === 'fa' ? 'واحد پول نمایش' : 'Display Currency'}</label>
          <select id="settings-currency" className="select" value={currency} onChange={(e) => setCurrency(e.target.value as CurrencyUnit)}>
            <option value="toman">{t(lang, 'toman')}</option>
            <option value="rial">{t(lang, 'rial')}</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button className="btn primary" onClick={downloadBusinessBackup}><Download size={15} /> {t(lang, 'exportBackup')}</button>
        <button className="btn" type="button" onClick={() => fileInput.current?.click()}><Upload size={15} /> {t(lang, 'importBackup')}</button>
        <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={handleUpload} />
        <button className="btn gold" onClick={() => protect('demo', () => {
          loadDemoData();
          setStatusMsg(lang === 'fa' ? 'دادهٔ نمونه بارگذاری شد.' : 'Demo data loaded.');
          setErrorMsg(null);
        })}><RotateCcw size={15} /> {t(lang, 'loadDemo')}</button>
        <button
          className="btn danger"
          onClick={() => protect('clear', () => {
            clearAllData();
            setStatusMsg(lang === 'fa' ? 'تمام داده‌ها پاک شدند.' : 'All records cleared.');
            setErrorMsg(null);
          })}
        >
          <Trash2 size={15} /> {t(lang, 'clearData')}
        </button>
      </div>
    </div>
  );
}
