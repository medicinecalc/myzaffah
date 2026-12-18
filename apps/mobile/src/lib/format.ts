// Numbers use Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩) in Arabic, and Western digits in English and French.
import { convert, currencySymbol, type CurrencyCode } from './currency';
import { getLang } from './i18n';

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** Shows a number or a string with digits in the current language's digits. */
export function ar(value: number | string): string {
  const s = String(value);
  const lang = getLang();
  if (lang === 'ar') {
    return s
      .replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)])
      .replace(/\./g, '٫')
      .replace(/,/g, '٬');
  }
  if (lang === 'fr') return s.replace(/,/g, '\u202F').replace(/\./g, ',');
  return s;
}

/** Converts Arabic-Indic or Persian digits typed by the user back to 0-9. */
export function toWesternDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

function groupThousands(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatNumber(n: number): string {
  return ar(groupThousands(n));
}

/** A price stored in `from` currency, shown in the currency the person chose. */
export function formatPrice(n: number, from: CurrencyCode): string {
  const v = convert(n, from);
  const sym = currencySymbol();
  return getLang() === 'en' ? `${sym} ${formatNumber(v)}` : `${formatNumber(v)} ${sym}`;
}

export function formatRating(r: number): string {
  return ar(r.toFixed(1));
}

export function formatKm(km: number): string {
  return `${ar(km < 10 ? km.toFixed(1) : Math.round(km))} ${getLang() === 'ar' ? 'كم' : 'km'}`;
}

const MONTHS = {
  ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  fr: ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'],
};

export const monthName = (m: number) => MONTHS[getLang()][m];

export function formatGregorian(d: Date): string {
  const lang = getLang();
  if (lang === 'en') return `${monthName(d.getMonth())} ${d.getDate()}, ${d.getFullYear()}`;
  return `${ar(d.getDate())} ${monthName(d.getMonth())} ${ar(d.getFullYear())}`;
}

/** Hijri date (Umm al-Qura). Falls back to nothing if the device lacks the calendar. */
export function formatHijri(d: Date): string {
  const locale = { ar: 'ar-SA-u-ca-islamic-umalqura-nu-arab', en: 'en-US-u-ca-islamic-umalqura', fr: 'fr-FR-u-ca-islamic-umalqura' }[getLang()];
  try {
    const s = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
    return getLang() === 'ar' ? ar(s) : s;
  } catch {
    return '';
  }
}

export function daysUntil(d: Date): number {
  const ms = d.getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}
