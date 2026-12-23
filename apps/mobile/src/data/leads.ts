// Sample conversations for the demo. The API will replace this file.
// A conversation is one couple and one vendor. Its key is `${vendorId}|${coupleKey}`;
// 'me' is the couple signed in on this device, other keys are sample couples.

export type QuoteRequest = {
  /** Event label, such as ليلة الزفاف. */
  event: string;
  /** ISO date of the event, if the couple has one. */
  date: string | null;
  guests: number;
  message: string;
};

export type ThreadInfo = {
  vendorId: string;
  coupleKey: string;
  coupleName: string;
  /** What the couple asked for when they requested a quote. */
  request?: QuoteRequest;
  startedAt: string;
};

export type LeadStatus = 'new' | 'replied' | 'offered' | 'booked';

export const threadKey = (vendorId: string, coupleKey = 'me') => `${vendorId}|${coupleKey}`;

export const SAMPLE_THREADS: Record<string, ThreadInfo> = {
  'flor-1|me': {
    vendorId: 'flor-1',
    coupleKey: 'me',
    coupleName: 'سارة وفهد',
    request: { event: 'ليلة الزفاف', date: '2027-03-14', guests: 300, message: 'نريد تنسيق زهور لليلة الزفاف بلونين: الأبيض والذهبي.' },
    startedAt: '2026-12-15T18:02:00',
  },
  'photo-1|me': { vendorId: 'photo-1', coupleKey: 'me', coupleName: 'سارة وفهد', startedAt: '2026-12-10T20:00:00' },
  'flor-1|l1': {
    vendorId: 'flor-1',
    coupleKey: 'l1',
    coupleName: 'نورة وفيصل',
    request: { event: 'ليلة الزفاف', date: '2027-03-14', guests: 400, message: 'نريد تنسيق زهور للكوشة والطاولات باللونين الأبيض والذهبي.' },
    startedAt: '2026-12-21T19:40:00',
  },
  'flor-1|l2': {
    vendorId: 'flor-1',
    coupleKey: 'l2',
    coupleName: 'سارة وعبدالله',
    request: { event: 'الملكة / كتب الكتاب', date: '2027-02-02', guests: 120, message: 'باقة عروس وتزيين بسيط للمجلس.' },
    startedAt: '2026-12-22T11:15:00',
  },
  'flor-1|l3': {
    vendorId: 'flor-1',
    coupleKey: 'l3',
    coupleName: 'ريم ومحمد',
    request: { event: 'ليلة الحناء', date: '2027-01-20', guests: 80, message: 'نحتاج زهورًا ملونة لجلسة الحناء.' },
    startedAt: '2026-12-18T16:00:00',
  },
};

type Msg = { id: string; from: 'couple' | 'vendor'; text: string; at: string; bookingId?: string };

export const SAMPLE_CHATS: Record<string, Msg[]> = {
  'flor-1|me': [
    { id: 'c1', from: 'couple', text: 'السلام عليكم، نريد تنسيق زهور لليلة الزفاف بلونين: الأبيض والذهبي.', at: '2026-12-15T18:02:00' },
    { id: 'c2', from: 'vendor', text: 'وعليكم السلام، مبارك مقدمًا! كم عدد الطاولات، وما تاريخ الحفل؟', at: '2026-12-15T18:20:00' },
    { id: 'c3', from: 'couple', text: 'عشرون طاولة، والحفل في ١٤ مارس.', at: '2026-12-15T18:31:00' },
    { id: 'c4', from: 'vendor', text: 'أرسلنا لكم عرض الحجز بالتفاصيل وسياسة الإلغاء.', at: '2026-12-16T10:05:00', bookingId: 'bk-2' },
  ],
  'photo-1|me': [
    { id: 'p1', from: 'couple', text: 'شكرًا لتأكيد الحجز. هل يمكن أن نتحدث هاتفيًا عن جدول التصوير؟', at: '2026-12-10T20:00:00' },
    { id: 'p2', from: 'vendor', text: 'بالتأكيد، رقمي 0551112233، وأنا متاحة مساءً.', at: '2026-12-10T20:12:00' },
  ],
  'flor-1|l1': [{ id: 'l1a', from: 'couple', text: 'نريد تنسيق زهور للكوشة والطاولات باللونين الأبيض والذهبي.', at: '2026-12-21T19:40:00' }],
  'flor-1|l2': [{ id: 'l2a', from: 'couple', text: 'باقة عروس وتزيين بسيط للمجلس.', at: '2026-12-22T11:15:00' }],
  'flor-1|l3': [
    { id: 'l3a', from: 'couple', text: 'نحتاج زهورًا ملونة لجلسة الحناء.', at: '2026-12-18T16:00:00' },
    { id: 'l3b', from: 'vendor', text: 'أهلًا بكم! باقة الحناء الملونة تبدأ من ١٬٨٠٠ ريال وتشمل الجلسة والطاولة الرئيسية.', at: '2026-12-18T17:10:00' },
  ],
};
