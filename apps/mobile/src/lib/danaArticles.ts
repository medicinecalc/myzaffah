import type { Article } from '../data/articles';
import { categoryById } from '../data/categories';
import { REGIONS, cityById } from '../data/regions';
import { VENDORS } from '../data/vendors';
import type { Lang } from './i18n';
import { EN, FR } from './translations';

const LANGS: Lang[] = ['ar', 'en', 'fr'];

function tr(lang: Lang, s: string, vars?: Record<string, string>): string {
  let out = lang === 'ar' ? s : ((lang === 'en' ? EN : FR)[s] ?? s);
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(v);
  return out;
}

const each = (f: (l: Lang) => string) => Object.fromEntries(LANGS.map((l) => [l, f(l)])) as Record<Lang, string>;

/**
 * When an admin announces al-Dana for a year, one article per country lists that country's honorees.
 * They are built from the honors data, so they stay in step with what the admin granted.
 */
export function danaArticles(announced: number[], honorsFor: (vendorId: string) => number[]): Article[] {
  const out: Article[] = [];
  for (const year of [...announced].sort((a, b) => b - a)) {
    for (const region of REGIONS) {
      const winners = VENDORS.filter((v) => cityById(v.cityId)?.region === region.id && honorsFor(v.id).includes(year));
      if (!winners.length) continue;
      // Arabic text uses Arabic-Indic digits, like the rest of the app.
      const num = (l: Lang, n: number) => (l === 'ar' ? String(n).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]) : String(n));
      out.push({
        id: `dana-${year}-${region.id}`,
        kind: 'dana',
        author: 'فريق myzaffah',
        authorRole: 'team',
        date: `${year + 1}-01-05`,
        region: region.id,
        title: each((l) => tr(l, 'الحاصلون على الدانة {0} في {1}', { 0: num(l, year), 1: tr(l, region.name) })),
        summary: each((l) => tr(l, '{0} من مقدمي الخدمات نالوا تكريم الدانة لهذا العام بعد مراجعة تقييماتهم وتعاملهم مع العرسان.', { 0: num(l, winners.length) })),
        body: [
          each((l) => tr(l, 'الدانة تكريم سنوي يمنحه فريق myzaffah بنفسه، بعد مراجعة التقييمات الصادقة من حجوزات حقيقية، والالتزام بالمواعيد وسياسات الإلغاء، وحسن التعامل.')),
          ...winners.map((v) =>
            each((l) => `${v.name}: ${tr(l, categoryById(v.categoryId)?.name ?? '')}، ${tr(l, cityById(v.cityId)?.name ?? '')}`.replace('، ', l === 'ar' ? '، ' : ', ')),
          ),
          each((l) => tr(l, 'مبارك لكل الحاصلين على الدانة، وشكرًا لكل العرسان الذين كتبوا تقييماتهم.')),
        ],
      });
    }
  }
  return out;
}
