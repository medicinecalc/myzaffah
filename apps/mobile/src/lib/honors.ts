/**
 * Al-Dana (the pearl): myzaffah's yearly honor for vendors, in the spirit of a Michelin star.
 * Strong reviews only make a vendor eligible. The myzaffah team reviews each one and an admin
 * grants the honor by hand for that year; it is never given automatically.
 */
export const HONOR_MIN_RATING = 4.7;
export const HONOR_MIN_REVIEWS = 50;

export const honorYear = () => new Date().getFullYear();

export function isEligible({ rating, count }: { rating: number; count: number }) {
  return rating >= HONOR_MIN_RATING && count >= HONOR_MIN_REVIEWS;
}

/** Years each sample vendor was honored. The API will replace this. */
export const SAMPLE_HONORS: Record<string, number[]> = {
  'hall-1': [2025, 2026],
  'photo-1': [2025, 2026],
  'henna-1': [2026],
  'flor-3': [2026],
  'makeup-1': [2025],
  'cake-1': [2025],
  'kw-beauty-1': [2026],
  'qa-decor-1': [2026],
  'bh-photo-1': [2026],
  'lb-zaffe-1': [2026],
};
