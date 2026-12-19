import type { Review } from '../data/vendors';

/**
 * Elite reviewer badges, in the spirit of Yelp Elite.
 * A member joins the elite once they have written REVIEWS_TO_JOIN reviews that follow the rules.
 * The badge then moves up every two years: green (years 1–2), bronze (3–4), gold (5–6), black (7 and on).
 */
export type BadgeTier = 'green' | 'bronze' | 'gold' | 'black';

export const REVIEWS_TO_JOIN = 3;

export const TIERS: { tier: BadgeTier; name: string; years: string; from: number; bg: string; fg: string }[] = [
  { tier: 'green', name: 'نخبة خضراء', years: 'السنة ١ و٢', from: 1, bg: '#E3F1E8', fg: '#1E6B45' },
  { tier: 'bronze', name: 'نخبة برونزية', years: 'السنة ٣ و٤', from: 3, bg: '#F4E4D6', fg: '#8A4F24' },
  { tier: 'gold', name: 'نخبة ذهبية', years: 'السنة ٥ و٦', from: 5, bg: '#F6EAC8', fg: '#7A5A12' },
  { tier: 'black', name: 'نخبة سوداء', years: 'السنة ٧ فما فوق', from: 7, bg: '#1F1F1F', fg: '#F2D58A' },
];

/** Which elite year a member is in: year 1 starts the day they join. */
export function eliteYear(since: string, now = new Date()): number {
  const ms = now.getTime() - new Date(since).getTime();
  return Math.max(1, Math.floor(ms / (365.25 * 24 * 3600 * 1000)) + 1);
}

export function tierFor(year: number) {
  return [...TIERS].reverse().find((x) => year >= x.from)!;
}

/** Sample members: when each one joined the elite. The API will send this with each review. */
const SAMPLE_ELITE_SINCE: Record<string, string> = {
  'أم فيصل': '2019-05-10',
  'نورة ع.': '2021-11-02',
  'سارة م.': '2023-08-20',
  'أبو خالد': '2018-02-14',
  ريم: '2026-03-01',
  'لمى ع.': '2025-06-15',
};

export function eliteSinceFor(review: Review): string | undefined {
  return review.authorEliteSince ?? (review.id.startsWith('u-') ? undefined : SAMPLE_ELITE_SINCE[review.author]);
}
