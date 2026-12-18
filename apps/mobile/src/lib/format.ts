// Every number shown in the app uses Arabic-Indic digits (٠١٢٣٤٥٦٧٨٩).
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function ar(value: number | string): string {
  return String(value)
    .replace(/[0-9]/g, (d) => AR_DIGITS[Number(d)])
    .replace(/\./g, '٫')
    .replace(/,/g, '٬');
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

export function formatPrice(n: number, currency: string): string {
  return `${formatNumber(n)} ${currency}`;
}

export function formatRating(r: number): string {
  return ar(r.toFixed(1));
}

export function formatKm(km: number): string {
  return `${ar(km < 10 ? km.toFixed(1) : Math.round(km))} كم`;
}

const GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export function formatGregorian(d: Date): string {
  return `${ar(d.getDate())} ${GREG_MONTHS[d.getMonth()]} ${ar(d.getFullYear())}`;
}

/** Hijri date (Umm al-Qura). Falls back to nothing if the device lacks the calendar. */
export function formatHijri(d: Date): string {
  try {
    const s = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(d);
    return ar(s);
  } catch {
    return '';
  }
}

export function daysUntil(d: Date): number {
  const ms = d.getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86400000));
}
