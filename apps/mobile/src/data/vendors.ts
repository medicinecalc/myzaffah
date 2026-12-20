// Sample vendors for the front end. The API will replace this file.
import type { LatLng } from '../lib/geo';
import { cityById } from './regions';

export type LicenceKind = 'trade' | 'commercial' | 'municipal' | 'freelance';

/** Vendors may upload up to this many photos; videos are links. */
export const MAX_PHOTOS = 40;

export type MediaItem = { id: string; kind: 'photo' | 'video'; seed: number; caption?: string; uri?: string };

export type Package = { name: string; price: number; details: string };

export type Review = {
  id: string;
  vendorId: string;
  author: string;
  rating: number;
  body: string;
  date: string; // ISO
  verifiedBooking: boolean;
  /**
   * Where the review came from. Only couples with a booking confirmed in the app can review;
   * at launch a vendor may also import up to 5 checked reviews from past clients, shown as imported.
   */
  source: 'booking' | 'imported';
  vendorReply?: string;
  dispute?: 'none' | 'under_review' | 'kept' | 'removed';
  photos?: string[];
};

export type Vendor = {
  id: string;
  categoryId: string;
  cityId: string;
  name: string;
  /** Written by the vendor, up to 150 characters; shown on listing cards. */
  short: string;
  about: string;
  location: LatLng;
  /** How far a mobile vendor travels, in km. */
  travelKm?: number;
  priceFrom: number;
  rating: number;
  ratingCount: number;
  /** Women-run and women-operated: no men on the team. The vendor declares it and must be truthful. */
  womenOnlyStaff?: boolean;
  /** One of the first hand-picked vendors in their city (up to 20 per city) at launch. */
  founding?: boolean;
  /** Trade licence or commercial registration, checked by an admin before the page goes live. */
  licence: { kind: LicenceKind; verified: boolean };
  /** Videos are linked from YouTube, Instagram, TikTok or Vimeo rather than uploaded. */
  videoLinks: string[];
  /** Shows "price on request" instead of a starting price. */
  priceOnRequest?: boolean;
  /** The vendor's own cancellation and refund policy, which the couple accepts when booking. */
  policy: string;
  media: MediaItem[];
  packages: Package[];
  joined: string;
};

function gallery(id: string, n: number, videos = 1): MediaItem[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `${id}-m${i}`,
    kind: i > 0 && i <= videos ? 'video' : 'photo',
    seed: i + id.length,
  }));
}

/** The first hand-picked vendors in each city, shown with the Founding Vendor badge. */
const FOUNDING = new Set([
  'hall-1', 'photo-1', 'flor-1', 'henna-1', 'makeup-1', 'cake-1', 'zaffa-1', 'kosha-1', 'plan-1',
  'hall-4', 'dj-3', 'flor-4', 'hall-5', 'hall-6', 'band-1', 'hall-7',
  'kw-hall-1', 'kw-beauty-1', 'qa-hall-1', 'qa-decor-1', 'bh-hall-1', 'bh-photo-1', 'om-hall-1', 'om-photo-1', 'lb-hall-1', 'lb-zaffe-1',
]);

function v(
  id: string,
  categoryId: string,
  cityId: string,
  name: string,
  short: string,
  offset: [number, number],
  priceFrom: number,
  rating: number,
  ratingCount: number,
  extra: Partial<Vendor> = {},
): Vendor {
  const c = cityById(cityId)!.center;
  return {
    id,
    categoryId,
    cityId,
    name,
    short,
    about:
      extra.about ??
      `${short}. نعمل مع العرسان منذ سنوات في ${cityById(cityId)!.name} وما حولها، ونهتم بكل تفصيل من أول تواصل حتى ليلة الفرح.`,
    location: { lat: c.lat + offset[0], lng: c.lng + offset[1] },
    priceFrom,
    rating,
    ratingCount,
    media: gallery(id, 8, 0),
    packages: extra.packages ?? [
      { name: 'الباقة الأساسية', price: priceFrom, details: 'الخدمة الأساسية لليلة واحدة' },
      { name: 'الباقة الذهبية', price: Math.round(priceFrom * 1.8), details: 'خدمة كاملة مع إضافات ومتابعة قبل الحفل' },
    ],
    joined: '2026-03-01',
    licence: { kind: 'trade', verified: true },
    videoLinks: [],
    founding: FOUNDING.has(id),
    policy:
      'يُدفع عربون ٣٠٪ لتأكيد الحجز. الإلغاء قبل ٦٠ يومًا من الموعد يسترد العربون كاملًا، وبين ٦٠ و٣٠ يومًا يسترد نصفه، وبعد ذلك لا يُسترد. يمكن تغيير الموعد مرة واحدة دون رسوم حسب التوفر.',
    ...extra,
  };
}

export const VENDORS: Vendor[] = [
  // Venues
  v('hall-1', 'halls', 'riyadh', 'قاعة الياقوت', 'قاعة فاخرة تتسع لـ٨٠٠ ضيف مع قسمين منفصلين عند الطلب', [0.05, 0.02], 45000, 4.8, 312),
  v('hall-2', 'halls', 'riyadh', 'قصر الأفراح الملكي', 'قصر أفراح بحديقة خارجية ومواقف واسعة', [-0.12, 0.08], 60000, 4.6, 201),
  v('hall-3', 'halls', 'riyadh', 'قاعة ليالي نجد', 'قاعة متوسطة الحجم بأسعار مناسبة للحفلات العائلية', [0.3, -0.25], 22000, 4.3, 88),
  v('hall-4', 'halls', 'jeddah', 'قاعة لؤلؤة البحر', 'قاعة مطلة على البحر مع إطلالة مميزة للتصوير', [0.02, -0.03], 52000, 4.7, 176),
  v('hall-5', 'halls', 'dubai', 'قاعة الواحة', 'قاعة عصرية في قلب دبي بخدمة ضيافة متكاملة', [0.03, 0.04], 70000, 4.5, 94),
  v('hall-6', 'halls', 'amman', 'قاعة الزيتونة', 'قاعة أفراح بإطلالة على عمّان وتتسع لـ٥٠٠ ضيف', [0.02, -0.02], 6000, 4.6, 140),
  v('hall-7', 'halls', 'baghdad', 'قاعة دجلة', 'قاعة أفراح على ضفاف دجلة مع قسم عائلي', [0.01, 0.02], 9000000, 4.4, 77),
  v('hotel-1', 'halls', 'riyadh', 'قاعة النخبة بفندق الواحة', 'قاعة فندقية بخدمة خمس نجوم وجناح للعروس', [0.04, -0.03], 80000, 4.7, 120, { priceOnRequest: true }),
  v('out-1', 'halls', 'riyadh', 'استراحة الغضا', 'استراحة واسعة بمسبح وجلسات خارجية للحفلات الصغيرة', [0.45, 0.35], 9000, 4.4, 65),
  // Transport
  v('car-1', 'transport', 'riyadh', 'ليموزين الفرح', 'سيارات فاخرة مع سائق وتزيين للزفة', [0.06, 0.06], 2500, 4.6, 98, { travelKm: 80 }),
  v('car-2', 'transport', 'riyadh', 'موكب العرسان', 'سيارات كلاسيكية وحديثة مع زينة الورد', [-0.2, -0.1], 1800, 4.4, 51, { travelKm: 40 }),
  v('bus-1', 'transport', 'riyadh', 'نقل الضيوف المميز', 'حافلات مكيفة لنقل الضيوف من الفنادق والمطار', [0.1, 0.0], 1200, 4.5, 37, { travelKm: 150 }),
  // Photo
  v('photo-1', 'photographers', 'riyadh', 'عدسة لمى', 'مصورة أفراح نسائية، تصوير طبيعي بلمسة فنية', [0.02, 0.05], 6000, 4.9, 410, { travelKm: 100, womenOnlyStaff: true, videoLinks: ['https://www.youtube.com/', 'https://www.instagram.com/'] }),
  v('photo-2', 'photographers', 'riyadh', 'استوديو لحظة', 'فريق تصوير رجالي ونسائي مع ألبوم فاخر', [-0.05, 0.1], 8500, 4.7, 233, { travelKm: 60 }),
  v('photo-3', 'photographers', 'dammam', 'ضوء الشرقية', 'تصوير أفراح ومناسبات في المنطقة الشرقية', [0.03, 0.01], 5000, 4.5, 81, { travelKm: 120 }),
  v('video-1', 'video', 'riyadh', 'فيلم ليلتنا', 'فيديو سينمائي للفرح مع تصوير بالدرون', [0.08, -0.04], 9000, 4.8, 129, { travelKm: 200, videoLinks: ['https://vimeo.com/', 'https://www.youtube.com/'] }),
  // Music
  v('dj-1', 'dj', 'riyadh', 'دي جي نغم', 'دي جي للحفلات النسائية مع إضاءة وصوت احترافي', [0.03, -0.06], 4000, 4.7, 188, { travelKm: 120, womenOnlyStaff: true }),
  v('dj-2', 'dj', 'riyadh', 'دي جي الليوان', 'قوائم أغاني خليجية وعربية حسب ذوقكم', [-0.25, 0.2], 3200, 4.5, 96, { travelKm: 50 }),
  v('dj-3', 'dj', 'jeddah', 'دي جي موج', 'خبرة في حفلات جدة والساحل الغربي', [0.04, 0.0], 3500, 4.6, 72, { travelKm: 90 }),
  v('dj-4', 'dj', 'dubai', 'دي جي سهرة', 'حفلات زفاف بأحدث أنظمة الصوت', [0.02, -0.01], 5000, 4.4, 40, { travelKm: 150 }),
  v('sing-1', 'singers', 'riyadh', 'فرقة طرب الخليج', 'مطربة وفرقة نسائية لإحياء ليلة الفرح', [0.0, 0.08], 12000, 4.8, 154, { travelKm: 300, womenOnlyStaff: true }),
  v('zaffa-1', 'bands', 'riyadh', 'زفة الأصالة', 'زفات مسجلة وحية بأسماء العرسان', [0.07, 0.03], 3000, 4.6, 210, { travelKm: 200 }),
  v('band-1', 'bands', 'amman', 'فرقة ليالي الشام', 'فرقة دبكة وزفة شامية مع طبل ومزمار', [0.01, 0.03], 900, 4.7, 66, { travelKm: 100 }),
  // Flowers
  v('flor-1', 'florists', 'riyadh', 'زهور الياسمين', 'تنسيق زهور للأفراح والملكات', [0.04, 0.03], 3500, 4.8, 126, { travelKm: 70 }),
  v('flor-2', 'florists', 'riyadh', 'بيت الورد', 'باقات العروس وتزيين الكوشة', [-0.09, -0.07], 2800, 4.6, 84, { travelKm: 40 }),
  v('flor-3', 'florists', 'riyadh', 'لمسة زهر', 'زهور طبيعية وتوصيل لكل المدن', [0.6, 0.5], 2200, 4.9, 210, { travelKm: 400 }),
  v('flor-4', 'florists', 'jeddah', 'وردة الحجاز', 'زهور مستوردة وتنسيقات عصرية', [0.03, 0.02], 3000, 4.5, 59, { travelKm: 60 }),
  v('kosha-1', 'decor', 'riyadh', 'كوشة ألف ليلة', 'تصميم كوشة وديكور قاعة بأفكار خاصة لكل عروس', [0.05, -0.02], 15000, 4.7, 143, { travelKm: 150 }),
  v('light-1', 'decor', 'riyadh', 'إضاءات النور', 'إضاءة مسرح وقاعة وتأثيرات ليلة الزفة', [-0.03, 0.04], 5000, 4.4, 33, { travelKm: 100 }),
  // Beauty
  v('henna-1', 'beauty', 'riyadh', 'نقوش سارة', 'نقش حناء سوداني وخليجي للعروس والضيفات', [0.02, 0.02], 800, 4.9, 302, { travelKm: 50, womenOnlyStaff: true }),
  v('makeup-1', 'beauty', 'riyadh', 'لمسات ريم', 'مكياج عروس وتسريحة مع تجربة قبل الفرح', [0.01, -0.04], 2500, 4.8, 277, { travelKm: 60, womenOnlyStaff: true }),
  // Fashion
  v('dress-1', 'dresses', 'riyadh', 'دار الفستان الأبيض', 'فساتين زفاف للبيع والإيجار مع تعديل', [0.03, 0.01], 6000, 4.6, 112),
  v('groom-1', 'dresses', 'riyadh', 'بشوت الأحساء', 'بشوت يدوية الصنع ومشالح للعريس ووالده', [-0.02, 0.03], 1500, 4.7, 89),
  // Food
  v('cater-1', 'catering', 'riyadh', 'ضيافة الكرم', 'بوفيه عشاء ومقبلات للأفراح من ١٠٠ إلى ١٠٠٠ ضيف', [0.06, -0.08], 120, 4.6, 160, { travelKm: 100 }),
  v('cake-1', 'cakes', 'riyadh', 'حلا العروس', 'كيك أفراح بطبقات وحلويات شرقية', [-0.04, -0.02], 1500, 4.8, 199, { travelKm: 60 }),
  v('coffee-1', 'catering', 'riyadh', 'قهوجية الديرة', 'قهوجيين ومباشرين بزي تقليدي', [0.09, 0.05], 900, 4.5, 74, { travelKm: 80 }),
  // Gifts
  v('gold-1', 'jewelers', 'riyadh', 'مجوهرات الشبكة', 'أطقم شبكة ذهب ٢١ و١٨ بتصاميم حصرية', [0.01, 0.01], 8000, 4.6, 58),
  v('favor-1', 'favors', 'riyadh', 'توزيعات فرحتنا', 'توزيعات مخصصة بأسماء العرسان', [-0.07, 0.02], 600, 4.7, 121, { travelKm: 500 }),
  // Invites
  v('card-1', 'invitations', 'riyadh', 'خط ودعوة', 'بطاقات دعوة مطبوعة بالخط العربي', [0.02, -0.01], 900, 4.8, 95, { travelKm: 1000 }),
  // Planning
  v('plan-1', 'planners', 'riyadh', 'تنسيق ليلة العمر', 'منسقة حفلات تتابع كل التفاصيل من البداية', [0.03, 0.06], 10000, 4.9, 67, { travelKm: 300 }),
  // Pre-wedding parties, rentals, officiants, photo booths, dance
  v('party-1', 'parties', 'riyadh', 'مجلس الملكة', 'مجلس فاخر لحفلات الملكة والحناء وعشاء العائلتين', [0.03, -0.05], 7000, 4.7, 58),
  v('rent-1', 'rentals', 'riyadh', 'تأجير ليلة', 'كراسي وطاولات ومفارش وأطقم ضيافة للأفراح', [-0.06, 0.04], 1500, 4.5, 44, { travelKm: 120 }),
  v('maazoun-1', 'officiants', 'riyadh', 'الشيخ عبدالله المأذون', 'مأذون شرعي لعقد القران مع جلسات استشارة قبل الزواج', [0.01, 0.02], 1000, 4.9, 136, { travelKm: 80 }),
  v('booth-1', 'photobooth', 'riyadh', 'ركن لقطة', 'ركن تصوير فوري للضيوف مع طباعة وخلفيات مخصصة', [0.05, 0.05], 2000, 4.6, 39, { travelKm: 100 }),
  v('dance-1', 'dance', 'riyadh', 'استوديو خطوة', 'دروس رقصة العرسان الأولى بخصوصية تامة', [-0.02, -0.03], 1200, 4.8, 27),
  v('travel-1', 'travel', 'riyadh', 'رحلات العسل', 'باقات شهر عسل في المالديف وتركيا وأوروبا', [0.0, 0.0], 14000, 4.5, 42),
  // Event insurance
  v('ins-1', 'insurance', 'riyadh', 'أمان للحفلات', 'تأمين إلغاء الحفل وتأجيله وتلف المعدات والمسؤولية تجاه الضيوف', [0.0, 0.02], 900, 4.6, 52, { travelKm: 1000 }),
  v('ins-2', 'insurance', 'dubai', 'درع المناسبات', 'وثائق تأمين للأفراح تغطي الإلغاء والحوادث داخل القاعة', [0.01, 0.0], 750, 4.5, 31, { travelKm: 500 }),
  // Kuwait (prices in KWD)
  v('kw-hall-1', 'halls', 'kuwaitcity', 'قاعة الشراع', 'قاعة أفراح على الخليج بقسمين منفصلين وتتسع لـ٦٠٠ ضيف', [0.02, 0.03], 3500, 4.7, 142),
  v('kw-photo-1', 'photographers', 'hawalli', 'عدسة دانة', 'مصورة أفراح نسائية في الكويت مع ألبوم فاخر', [0.01, -0.01], 450, 4.8, 96, { travelKm: 80, womenOnlyStaff: true }),
  v('kw-band-1', 'bands', 'kuwaitcity', 'فرقة العرضة الكويتية', 'زفة كويتية وخماري مع فرقة نسائية', [-0.03, 0.02], 300, 4.6, 71, { travelKm: 120 }),
  v('kw-flor-1', 'florists', 'ahmadi', 'ورد الأحمدي', 'تنسيق زهور الكوشة وباقات العروس', [0.02, 0.01], 250, 4.5, 38, { travelKm: 100 }),
  v('kw-beauty-1', 'beauty', 'kuwaitcity', 'لمسات نوف', 'مكياج وتسريحة عروس مع تجربة قبل الفرح', [0.01, 0.04], 150, 4.9, 188, { travelKm: 60, womenOnlyStaff: true }),
  // Qatar (prices in QAR)
  v('qa-hall-1', 'halls', 'doha', 'قاعة اللؤلؤة', 'قاعة فندقية في الدوحة بخدمة ضيافة كاملة', [0.02, 0.01], 45000, 4.7, 121),
  v('qa-photo-1', 'photographers', 'doha', 'استوديو الدفنة', 'تصوير أفراح رجالي ونسائي وفيديو سينمائي', [-0.02, 0.02], 6000, 4.6, 84, { travelKm: 80 }),
  v('qa-decor-1', 'decor', 'doha', 'كوشة الريان', 'تصميم كوشة وديكور قاعة بطابع قطري', [0.03, -0.03], 12000, 4.8, 67, { travelKm: 100 }),
  v('qa-henna-1', 'beauty', 'wakrah', 'حناء الوكرة', 'نقش حناء خليجي للعروس والضيفات', [0.01, 0.0], 700, 4.7, 112, { travelKm: 60, womenOnlyStaff: true }),
  // Bahrain (prices in BHD)
  v('bh-hall-1', 'halls', 'manama', 'قاعة دلمون', 'قاعة أفراح في المنامة تتسع لـ٥٠٠ ضيف', [0.01, 0.01], 3000, 4.6, 98),
  v('bh-photo-1', 'photographers', 'muharraq', 'لقطة المحرق', 'مصورة أفراح نسائية بأسلوب طبيعي', [0.0, 0.01], 500, 4.8, 64, { travelKm: 50, womenOnlyStaff: true }),
  v('bh-flor-1', 'florists', 'manama', 'زهور اللؤلؤ', 'زهور طبيعية وتنسيق طاولات وكوشة', [-0.01, 0.02], 300, 4.5, 41, { travelKm: 40 }),
  v('bh-cake-1', 'cakes', 'manama', 'حلويات البحرين', 'كيك أفراح وحلوى بحرينية للضيوف', [0.02, -0.01], 120, 4.7, 133, { travelKm: 40 }),
  // Oman (prices in OMR)
  v('om-hall-1', 'halls', 'muscat', 'قاعة اللبان', 'قاعة أفراح في مسقط بإطلالة على الجبال', [0.02, 0.03], 2500, 4.6, 87),
  v('om-photo-1', 'photographers', 'muscat', 'عدسة مسقط', 'تصوير أفراح وفيديو بالدرون', [-0.02, 0.01], 400, 4.7, 59, { travelKm: 150 }),
  v('om-band-1', 'bands', 'salalah', 'فرقة البرعة', 'فنون شعبية عمانية وزفة للعرسان', [0.01, 0.01], 350, 4.8, 46, { travelKm: 200 }),
  v('om-dress-1', 'dresses', 'sohar', 'دار الكمة والخنجر', 'خناجر ومصار وكمة للعريس وأزياء عمانية للعروس', [0.0, 0.01], 600, 4.6, 33),
  // Lebanon (prices in USD, as weddings there are priced)
  v('lb-hall-1', 'halls', 'beirut', 'قاعة الأرز', 'قاعة أفراح بحديقة وإطلالة على البحر', [0.01, 0.02], 12000, 4.7, 154),
  v('lb-photo-1', 'photographers', 'jounieh', 'استوديو جونيه', 'تصوير وفيديو أعراس بلمسة سينمائية', [0.01, 0.0], 1500, 4.8, 102, { travelKm: 80 }),
  v('lb-zaffe-1', 'bands', 'beirut', 'زفة بيروت', 'زفة لبنانية مع طبل وسيوف ودبكة', [-0.01, 0.01], 800, 4.9, 176, { travelKm: 120 }),
  v('lb-flor-1', 'florists', 'tripoli', 'زهر طرابلس', 'زهور وتزيين الطاولات والممر', [0.01, -0.01], 1200, 4.5, 39, { travelKm: 90 }),
  v('lb-cake-1', 'cakes', 'beirut', 'حلويات الشام والأرز', 'كيك أفراح وحلويات عربية', [0.02, 0.0], 400, 4.6, 88, { travelKm: 60 }),
];

export const vendorById = (id: string) => VENDORS.find((x) => x.id === id);

const AUTHORS = ['أم فيصل', 'نورة ع.', 'عبدالله', 'سارة م.', 'ريم', 'أبو خالد', 'هيا', 'لمى ع.'];
const BODIES: [number, string][] = [
  [5, 'تعامل راقٍ والتزام بالموعد، وكان كل شيء كما اتفقنا. أنصح بهم.'],
  [5, 'من أجمل اختياراتنا للفرح، وقد سأل عنهم كل الضيوف.'],
  [4, 'عمل ممتاز، لكن التواصل كان بطيئًا قليلًا قبل الحفل.'],
  [5, 'دقة في التفاصيل وأسعار معقولة مقارنة بغيرهم.'],
  [3, 'الخدمة جيدة، لكنهم تأخروا نصف ساعة عن الموعد.'],
  [4, 'تجربة جميلة، وتعاونوا معنا في التعديلات.'],
];

export const SAMPLE_REVIEWS: Review[] = VENDORS.flatMap((vendor, vi) =>
  [0, 1, 2].map((k) => {
    const [rating, body] = BODIES[(vi + k) % BODIES.length];
    return {
      id: `${vendor.id}-r${k}`,
      vendorId: vendor.id,
      author: AUTHORS[(vi * 3 + k) % AUTHORS.length],
      rating,
      body,
      date: `2026-${String(((vi + k) % 9) + 1).padStart(2, '0')}-1${k}`,
      verifiedBooking: k !== 2,
      source: k === 2 ? 'imported' : 'booking',
      vendorReply: k === 0 ? 'شكرًا لكم، سعدنا بخدمتكم ونتمنى لكم حياة سعيدة.' : undefined,
      // One sample review a vendor reported, so the admin queue has something to show.
      dispute: vendor.id === 'hall-3' && k === 1 ? 'under_review' : 'none',
    } satisfies Review;
  }),
);
