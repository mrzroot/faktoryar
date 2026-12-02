import { DataProtection } from './components/DataProtection';
import { ThemeToggle, applyThemeAttributes } from './components/ThemeToggle';
import { useEffect, useLayoutEffect, useState } from 'react';
import { t } from './lib/i18n';
import { AppShell } from './pages/AppShell';
import { LandingPage } from './pages/LandingPage';
import { useAppStore } from './store/useAppStore';

const appTabs = ['dashboard', 'products', 'customers', 'invoices', 'expenses', 'reports', 'settings'];

function parseHash(): { mode: 'landing' | 'app'; tab: string } {
  const [, mode, requestedTab] = window.location.hash.slice(1).split('/');
  const tab = appTabs.includes(requestedTab) ? requestedTab : 'dashboard';
  return { mode: mode === 'app' ? 'app' : 'landing', tab };
}

export function App() {
  const { hydrated, hydrate, lang, theme, currency, setLang, setTheme, setCurrency } = useAppStore();
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useLayoutEffect(() => {
    if (!hydrated) return;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    applyThemeAttributes(theme);
  }, [hydrated, lang, theme]);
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
            <button className="btn sm" type="button" onClick={() => setCurrency(currency === 'toman' ? 'rial' : 'toman')}>
              {t(lang, currency)}
            </button>
            <ThemeToggle lang={lang} mode={theme} onChange={setTheme} />
            <button
              className="mrz-lang-pill"
              type="button"
              lang={lang === 'fa' ? 'en' : 'fa'}
              aria-label={lang === 'fa' ? 'Switch to English' : 'تغییر به فارسی'}
              onClick={() => setLang(lang === 'fa' ? 'en' : 'fa')}
            >
              <span className={lang === 'fa' ? 'on' : ''}>فا</span>
              <span className={lang === 'en' ? 'on' : ''}>EN</span>
            </button>
            <a
              className="btn sm fy-gh"
              href="https://github.com/mrzroot/faktoryar"
              target="_blank"
              rel="noopener"
              aria-label="GitHub repository"
            >
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
                <path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
              <span>GitHub</span>
            </a>
            {route.mode === 'landing' ? (
              <button className="btn sm primary" type="button" onClick={() => goHash('/app/dashboard')}>{t(lang, 'openApp')}</button>
            ) : (
              <button className="btn sm" type="button" onClick={() => goHash('/')}>{t(lang, 'backIntro')}</button>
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
