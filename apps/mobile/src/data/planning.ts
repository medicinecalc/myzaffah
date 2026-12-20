export type EventType = 'khutba' | 'milka' | 'henna' | 'zaffa';

export const EVENT_TYPES: { id: EventType; name: string; hint: string }[] = [
  { id: 'khutba', name: 'الخطبة', hint: 'طلب اليد وقراءة الفاتحة' },
  { id: 'milka', name: 'الملكة / كتب الكتاب', hint: 'عقد القران' },
  { id: 'henna', name: 'ليلة الحناء', hint: 'حفلة الحناء للعروس' },
  { id: 'zaffa', name: 'ليلة الزفاف', hint: 'الحفل الرئيسي والزفة' },
];

export type ChecklistTemplate = { id: string; title: string; event?: EventType; monthsBefore: number };

export const CHECKLIST_TEMPLATE: ChecklistTemplate[] = [
  { id: 't1', title: 'تحديد المناسبات وعدد الضيوف التقريبي مع العائلتين', monthsBefore: 12 },
  { id: 't2', title: 'اختيار تاريخ الملكة والزفاف', monthsBefore: 12 },
  { id: 't3', title: 'حجز القاعة', event: 'zaffa', monthsBefore: 10 },
  { id: 't4', title: 'الاتفاق على المهر والشبكة', event: 'khutba', monthsBefore: 10 },
  { id: 't5', title: 'حجز المصورة', event: 'zaffa', monthsBefore: 8 },
  { id: 't6', title: 'اختيار منسق الكوشة والزهور', event: 'zaffa', monthsBefore: 6 },
  { id: 't7', title: 'اختيار فستان الزفاف', event: 'zaffa', monthsBefore: 6 },
  { id: 't8', title: 'حجز فرقة الزفة أو الدي جي', event: 'zaffa', monthsBefore: 5 },
  { id: 't9', title: 'حجز نقاشة الحناء', event: 'henna', monthsBefore: 3 },
  { id: 't10', title: 'تجهيز قائمة الضيوف مع العائلتين', monthsBefore: 3 },
  { id: 't11', title: 'إرسال الدعوات عبر واتساب', monthsBefore: 2 },
  { id: 't12', title: 'تجربة المكياج والتسريحة', event: 'zaffa', monthsBefore: 1 },
  { id: 't13', title: 'تأكيد أعداد الضيوف مع القاعة والضيافة', monthsBefore: 0.5 },
];

/** The day-of schedule a couple starts from; every line can be edited or removed. */
export type TimelineItem = { id: string; time: string; title: string; note?: string };

export const TIMELINE_TEMPLATE: TimelineItem[] = [
  { id: 'tl1', time: '14:00', title: 'تجهيز العروس: المكياج والتسريحة' },
  { id: 'tl2', time: '17:00', title: 'جلسة تصوير العروسين والعائلة' },
  { id: 'tl3', time: '19:30', title: 'استقبال الضيوف والقهوة العربية' },
  { id: 'tl4', time: '21:00', title: 'دخول العروس مع الزفة' },
  { id: 'tl5', time: '22:00', title: 'العشاء' },
  { id: 'tl6', time: '23:00', title: 'قطع الكيك' },
  { id: 'tl7', time: '00:30', title: 'نهاية الحفل وتوديع الضيوف' },
];

/** A table in the hall; seats are filled by households from the guest list. */
export type SeatTable = { id: string; name: string; seats: number; section: 'men' | 'women' | 'all'; guestIds: string[] };

export const SAMPLE_TABLES: SeatTable[] = [
  { id: 'tb1', name: 'طاولة العائلة', seats: 12, section: 'all', guestIds: ['g1'] },
  { id: 'tb2', name: 'طاولة ١', seats: 10, section: 'all', guestIds: ['g3'] },
  { id: 'tb3', name: 'طاولة ٢', seats: 10, section: 'all', guestIds: [] },
];

export type InviteStyleId = 'royal' | 'emerald' | 'crimson' | 'ivory';

/** Invitation card styles the couple chooses from. */
export const INVITE_STYLES: { id: InviteStyleId; name: string; bg: string; card: string; ink: string; accent: string; frame: string }[] = [
  { id: 'royal', name: 'ملكي أزرق', bg: '#132B61', card: '#FAF6EE', ink: '#132B61', accent: '#B4873A', frame: '#B4873A' },
  { id: 'emerald', name: 'زمردي', bg: '#0F3B30', card: '#FAF6EE', ink: '#0F3B30', accent: '#8A6527', frame: '#B4873A' },
  { id: 'crimson', name: 'أحمر وذهبي', bg: '#7E1C24', card: '#FFF8EE', ink: '#7E1C24', accent: '#B4873A', frame: '#D9B26A' },
  { id: 'ivory', name: 'عاجي بسيط', bg: '#EFE6D6', card: '#FFFFFF', ink: '#231F1C', accent: '#8A6527', frame: '#CDB98F' },
];

export type Invitation = {
  style: InviteStyleId;
  names: string;
  /** Free text line under the names, e.g. the families' names. */
  hosts: string;
  venue: string;
  message: string;
  /** A photo of the couple shown on the card and in the WhatsApp link preview. */
  photoUri: string | null;
};

/** Optional paid extras for couples, launching later. Planning itself stays free. */
export const EXTRAS: { id: string; name: string; body: string; icon: 'print-outline' | 'videocam-outline' }[] = [
  { id: 'printed', name: 'بطاقات دعوة مطبوعة', body: 'نطبع بطاقتكم على ورق فاخر ونوصلها إليكم، بالتصميم نفسه الذي اخترتموه.', icon: 'print-outline' },
  { id: 'stream', name: 'بث مباشر للفرح', body: 'رابط خاص يشاهد منه الأقارب في الخارج، يصل فقط إلى من تختارونه، ولا يشمل قسم النساء إلا بطلبكم.', icon: 'videocam-outline' },
];
