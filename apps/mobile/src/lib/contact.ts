import { toWesternDigits } from './format';

/**
 * One form of a phone number or email, so the same person matches however they typed it:
 * emails in lower case; phone numbers by their last 9 digits (drops +966, 00971, a leading 0 and spaces).
 */
export function contactKey(raw: string): string {
  const s = toWesternDigits(raw ?? '').trim().toLowerCase();
  if (s.includes('@')) return s;
  const digits = s.replace(/\D/g, '');
  return digits.length > 9 ? digits.slice(-9) : digits;
}
