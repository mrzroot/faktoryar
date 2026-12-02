import type { CurrencyUnit, Lang } from '../types';

const PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

const JALALI_MONTHS_FA = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

const JALALI_MONTHS_EN = [
  'Farvardin', 'Ordibehesht', 'Khordad', 'Tir', 'Mordad', 'Shahrivar',
  'Mehr', 'Aban', 'Azar', 'Dey', 'Bahman', 'Esfand',
];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

export function formatNumber(value: number, lang: Lang): string {
  const formatted = Math.round(value).toLocaleString('en-US');
  return lang === 'fa' ? toPersianDigits(formatted) : formatted;
}

/**
 * Converts a Gregorian date (year, month 1..12, day 1..31) to Jalali [jy, jm, jd].
 * Standard algorithmic conversion (Borkowski / Kazimierz).
 */
export function gregorianToJalali(gy: number, gm: number, gd: number): [number, number, number] {
  const gdm = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    355666 +
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) +
    gd +
    gdm[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}

export function formatJalaliDate(isoDate: string, lang: Lang, withMonthName = false): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return isoDate;
  const [jy, jm, jd] = gregorianToJalali(Number(m[1]), Number(m[2]), Number(m[3]));
  if (withMonthName) {
    const monthName = lang === 'fa' ? JALALI_MONTHS_FA[jm - 1] : JALALI_MONTHS_EN[jm - 1];
    const str = `${jd} ${monthName} ${jy}`;
    return lang === 'fa' ? toPersianDigits(str) : str;
  }
  const pad = (n: number) => String(n).padStart(2, '0');
  const raw = `${jy}/${pad(jm)}/${pad(jd)}`;
  return lang === 'fa' ? toPersianDigits(raw) : raw;
}

export function getJalaliMonthKey(isoDate: string): { key: string; labelFa: string; labelEn: string } {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoDate);
  if (!m) return { key: '0000-00', labelFa: 'نامشخص', labelEn: 'Unknown' };
  const [jy, jm] = gregorianToJalali(Number(m[1]), Number(m[2]), Number(m[3]));
  return {
    key: `${jy}-${String(jm).padStart(2, '0')}`,
    labelFa: `${JALALI_MONTHS_FA[jm - 1]} ${toPersianDigits(jy)}`,
    labelEn: `${JALALI_MONTHS_EN[jm - 1]} ${jy}`,
  };
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatCurrency(amountRial: number, unit: CurrencyUnit, lang: Lang): string {
  const val = unit === 'toman' ? Math.round(amountRial / 10) : Math.round(amountRial);
  const numStr = formatNumber(val, lang);
  if (lang === 'fa') {
    return `${numStr} ${unit === 'toman' ? 'تومان' : 'ریال'}`;
  }
  return `${numStr} ${unit === 'toman' ? 'Toman' : 'Rial'}`;
}
