export type EventType = 'khutba' | 'milka' | 'henna' | 'zaffa';

export const EVENT_TYPES: { id: EventType; name: string; hint: string }[] = [
  { id: 'khutba', name: 'الخطبة', hint: 'طلب اليد وقراءة الفاتحة' },
  { id: 'milka', name: 'الملكة / كتب الكتاب', hint: 'عقد القران' },
  { id: 'henna', name: 'ليلة الحناء', hint: 'حفلة الحناء للعروس' },
  { id: 'zaffa', name: 'ليلة الزفاف', hint: 'الحفل الرئيسي والزفة' },
];

export type ChecklistTemplate = { id: string; title: string; event?: EventType; monthsBefore: number };

export const CHECKLIST_TEMPLATE: ChecklistTemplate[] = [
  { id: 't1', title: 'تحديد ميزانية الفرح مع العائلتين', monthsBefore: 12 },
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

export type BudgetLine = { id: string; title: string; estimated: number; actual: number; isPrivate?: boolean };

export const BUDGET_TEMPLATE: BudgetLine[] = [
  { id: 'b1', title: 'القاعة', estimated: 45000, actual: 0 },
  { id: 'b2', title: 'التصوير', estimated: 8000, actual: 0 },
  { id: 'b3', title: 'الكوشة والزهور', estimated: 15000, actual: 0 },
  { id: 'b4', title: 'الفستان والتجميل', estimated: 12000, actual: 0 },
  { id: 'b5', title: 'الضيافة', estimated: 30000, actual: 0 },
  { id: 'b6', title: 'المهر', estimated: 50000, actual: 0, isPrivate: true },
  { id: 'b7', title: 'الشبكة', estimated: 20000, actual: 0, isPrivate: true },
];

export const BUDGET_RANGES = [
  { id: 'b-low', label: 'أقل من ٥٠ ألف' },
  { id: 'b-mid', label: '٥٠ – ١٥٠ ألف' },
  { id: 'b-high', label: '١٥٠ – ٣٠٠ ألف' },
  { id: 'b-top', label: 'أكثر من ٣٠٠ ألف' },
];
