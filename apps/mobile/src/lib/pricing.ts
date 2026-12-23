// Vendor pricing plan. The clock starts on the day a vendor's application is approved:
//   1. Free for the first 180 days.
//   2. A small flat monthly fee from day 181 until the end of the first year.
//   3. The full monthly price from the start of the second year.
// Amounts are not set yet, so the app never shows a figure. No billing is built.

export const FREE_DAYS = 180;
export const YEAR_DAYS = 365;

export type PricingStage = 'free' | 'intro' | 'full';

const DAY = 24 * 60 * 60 * 1000;

function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d;
}

export function vendorPricing(approvedOn: string, now = new Date()) {
  const freeEnds = addDays(approvedOn, FREE_DAYS);
  const introEnds = addDays(approvedOn, YEAR_DAYS);
  const stage: PricingStage = now < freeEnds ? 'free' : now < introEnds ? 'intro' : 'full';
  const next = stage === 'free' ? freeEnds : stage === 'intro' ? introEnds : null;
  const daysLeft = next ? Math.max(0, Math.ceil((next.getTime() - now.getTime()) / DAY)) : 0;
  const elapsed = Math.max(0, Math.floor((now.getTime() - addDays(approvedOn, 0).getTime()) / DAY));
  return { stage, freeEnds, introEnds, daysLeft, elapsed: Math.min(elapsed, YEAR_DAYS) };
}
