import { DataProtection } from './components/DataProtection';
import { useEffect, useState } from 'react';
import { t } from './lib/i18n';
import { AppShell } from './pages/AppShell';
import { LandingPage } from './pages/LandingPage';
import { useAppStore } from './store/useAppStore';

function parseHash(): { mode: 'landing' | 'app'; tab: string } {
  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('/app')) {
    const seg = h.split('/')[2] || 'dashboard';
    return { mode: 'app', tab: seg };
  }
  return { mode: 'landing', tab: 'dashboard' };
}

export function App() {
  const { hydrated, hydrate, lang, theme, currency, setLang, setTheme, setCurrency } = useAppStore();
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    void hydrate().then(() => {
      const q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'fa' || q === 'en') setLang(q);
    });
  }, [hydrate, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const goHash = (hashPath: string) => {
    window.location.hash = hashPath;
    setRoute(parseHash());
  };

  if (!hydrated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)' }}>
        {lang === 'fa' ? 'در حال بارگذاری...' : 'Loading...'}
      </div>
    );
  }

  return (
    <DataProtection>
      <header className="fy-header no-print">
        <div className="fy-header-in">
          <a href="#/" className="fy-brand" onClick={(e) => { e.preventDefault(); goHash('/'); }}>
            <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
              <rect width="32" height="32" rx="6" fill="var(--ink)" />
              <path d="M8 8h16v16l-3-2-3 2-2-2-2 2-3-2-3 2V8z" fill="var(--gold)" />
              <path d="M11 13h10M11 17h6" stroke="#fffdf9" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>{t(lang, 'brand')}</span>
          </a>

          <div className="fy-actions">
            <button className="btn sm" onClick={() => setCurrency(currency === 'toman' ? 'rial' : 'toman')}>
              {t(lang, currency)}
            </button>
            <button className="btn sm" onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}>
              {lang === 'fa' ? 'EN' : 'فا'}
            </button>
            <button
              className="btn sm"
              onClick={() => setTheme(theme === 'auto' ? 'light' : theme === 'light' ? 'dark' : 'auto')}
            >
              {theme}
            </button>
            {route.mode === 'landing' ? (
              <button className="btn sm primary" onClick={() => goHash('/app/dashboard')}>{t(lang, 'openApp')}</button>
            ) : (
              <button className="btn sm" onClick={() => goHash('/')}>{t(lang, 'backIntro')}</button>
            )}
          </div>
        </div>
      </header>

      {route.mode === 'landing' ? (
        <LandingPage onOpenApp={(path) => goHash(path || '/app/dashboard')} />
      ) : (
        <AppShell tab={route.tab} onNavigate={(tab) => goHash(`/app/${tab}`)} />
      )}
    </DataProtection>
  );
}
