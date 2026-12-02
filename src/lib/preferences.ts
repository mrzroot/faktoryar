import type { Lang, ThemeMode } from '../types';

function readPreference(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writePreference(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Session controls still work if the browser disables local storage.
  }
}

export function readLanguage(fallback?: Lang): Lang {
  const requested = new URLSearchParams(window.location.search).get('lang');
  if (requested === 'fa' || requested === 'en') return requested;
  const saved = readPreference('mrz-lang');
  if (saved === 'fa' || saved === 'en') return saved;
  return fallback ?? (navigator.language.toLowerCase().startsWith('fa') ? 'fa' : 'en');
}

export function readTheme(fallback: ThemeMode = 'auto'): ThemeMode {
  const saved = readPreference('mrz-theme');
  if (saved === 'dark' || saved === 'light') return saved;
  if (saved === 'system' || saved === 'auto') return 'auto';
  return fallback;
}

export function saveLanguage(lang: Lang): void {
  writePreference('mrz-lang', lang);
  const url = new URL(window.location.href);
  if (url.searchParams.get('lang') !== lang) {
    url.searchParams.set('lang', lang);
    window.history.replaceState(window.history.state, '', url);
  }
}

export function saveTheme(theme: ThemeMode): void {
  writePreference('mrz-theme', theme === 'auto' ? 'system' : theme);
}
