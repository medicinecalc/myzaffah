import { getLang } from './i18n';

export type CurrencyCode = 'SAR' | 'AED' | 'JOD' | 'IQD' | 'BHD' | 'KWD' | 'OMR' | 'LBP' | 'QAR' | 'USD' | 'EUR';

/**
 * Units per US dollar. SAR, AED, JOD, BHD, OMR and QAR are pegged; IQD and LBP are the official
 * central-bank rates; KWD is pegged to a basket and EUR floats, so those two are sample rates
 * until the back end supplies live rates.
 */
const PER_USD: Record<CurrencyCode, number> = { SAR: 3.75, AED: 3.6725, JOD: 0.709, IQD: 1310, BHD: 0.376, KWD: 0.307, OMR: 0.3845, LBP: 89500, QAR: 3.64, USD: 1, EUR: 0.86 };

export const CURRENCIES: { code: CurrencyCode; ar: string; en: string; fr: string; symbolAr: string }[] = [
  { code: 'SAR', ar: 'ريال سعودي', en: 'Saudi riyal', fr: 'Riyal saoudien', symbolAr: 'ر.س' },
  { code: 'AED', ar: 'درهم إماراتي', en: 'UAE dirham', fr: 'Dirham émirati', symbolAr: 'د.إ' },
  { code: 'JOD', ar: 'دينار أردني', en: 'Jordanian dinar', fr: 'Dinar jordanien', symbolAr: 'د.أ' },
  { code: 'IQD', ar: 'دينار عراقي', en: 'Iraqi dinar', fr: 'Dinar irakien', symbolAr: 'د.ع' },
  { code: 'BHD', ar: 'دينار بحريني', en: 'Bahraini dinar', fr: 'Dinar bahreïni', symbolAr: 'د.ب' },
  { code: 'KWD', ar: 'دينار كويتي', en: 'Kuwaiti dinar', fr: 'Dinar koweïtien', symbolAr: 'د.ك' },
  { code: 'OMR', ar: 'ريال عماني', en: 'Omani rial', fr: 'Rial omanais', symbolAr: 'ر.ع' },
  { code: 'LBP', ar: 'ليرة لبنانية', en: 'Lebanese pound', fr: 'Livre libanaise', symbolAr: 'ل.ل' },
  { code: 'QAR', ar: 'ريال قطري', en: 'Qatari riyal', fr: 'Riyal qatari', symbolAr: 'ر.ق' },
  { code: 'USD', ar: 'دولار أمريكي', en: 'US dollar', fr: 'Dollar américain', symbolAr: 'دولار' },
  { code: 'EUR', ar: 'يورو', en: 'Euro', fr: 'Euro', symbolAr: 'يورو' },
];

let selected: CurrencyCode = 'SAR';

/** Called by the store whenever the chosen currency changes. */
export function setCurrency(c: CurrencyCode) {
  selected = c;
}
export const getCurrency = () => selected;

export function currencySymbol(code: CurrencyCode = selected): string {
  const c = CURRENCIES.find((x) => x.code === code)!;
  return getLang() === 'ar' ? c.symbolAr : code;
}

export function currencyName(code: CurrencyCode): string {
  const c = CURRENCIES.find((x) => x.code === code)!;
  return c[getLang()];
}

function tidy(n: number): number {
  if (n < 100) return Math.round(n);
  if (n < 10000) return Math.round(n / 10) * 10;
  if (n < 1000000) return Math.round(n / 100) * 100;
  return Math.round(n / 1000) * 1000;
}

/** Converts an amount from one currency to the one the person chose. */
export function convert(amount: number, from: CurrencyCode, to: CurrencyCode = selected): number {
  if (from === to) return amount;
  return tidy((amount / PER_USD[from]) * PER_USD[to]);
}

/** Exact conversion back, used when the person types an amount in their chosen currency. */
export function convertBack(amount: number, to: CurrencyCode): number {
  if (to === selected) return amount;
  return Math.round((amount / PER_USD[selected]) * PER_USD[to]);
}
