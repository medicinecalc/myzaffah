import type { LicenceKind } from './vendors';

/** Admins of the platform. The owner can add and remove other admins. */
export type Admin = { id: string; name: string; contact: string; role: 'owner' | 'admin'; addedAt: string };

export const SAMPLE_ADMINS: Admin[] = [{ id: 'ad-1', name: 'sam', contact: 'owner@myzaffah.com', role: 'owner', addedAt: '2026-12-01' }];

export const LICENCE_KINDS: { id: LicenceKind; label: string; hint: string }[] = [
  { id: 'trade', label: 'رخصة تجارية', hint: 'دول الخليج والأردن والعراق' },
  { id: 'commercial', label: 'سجل تجاري', hint: 'لبنان والدول التي تصدر سجلًا بدل الرخصة' },
  { id: 'municipal', label: 'تصريح بلدية', hint: 'للأنشطة الصغيرة المسجلة لدى البلدية' },
  { id: 'freelance', label: 'رخصة عمل حر', hint: 'مثل تصاريح العمل الحر في السعودية والإمارات' },
];

/** A vendor's application to join, reviewed by an admin before the page goes live. */
export type VendorApplication = {
  id: string;
  business: string;
  ownerName: string;
  phone: string;
  email: string;
  categories: string[];
  cityId: string;
  licenceKind: LicenceKind;
  licenceNumber: string;
  licenceExpiry: string;
  /** Photos of the licence document, the shop front or workplace, and past work. */
  licenceDoc: boolean;
  businessPhotos: number;
  workPhotos: number;
  womenRun: boolean;
  short: string;
  website: string;
  status: 'pending' | 'approved' | 'rejected' | 'more_info';
  note?: string;
  /** The applicant's answer when the team asked for more information. */
  reply?: string;
  /** Work photos sent with the application; they become the first photos of the page once approved. */
  photos?: string[];
  /** The vendor page created when an admin approved the application. */
  vendorId?: string;
  submittedAt: string;
};

export const SAMPLE_APPLICATIONS: VendorApplication[] = [
  {
    id: 'app-1',
    business: 'قاعة الماسة',
    ownerName: 'خالد العتيبي',
    phone: '0551234567',
    email: 'info@almasa.example',
    categories: ['halls'],
    cityId: 'riyadh',
    licenceKind: 'trade',
    licenceNumber: '1010987654',
    licenceExpiry: '2027-09-30',
    licenceDoc: true,
    businessPhotos: 4,
    workPhotos: 12,
    womenRun: false,
    short: 'قاعة أفراح تتسع لـ٦٠٠ ضيف مع قسمين منفصلين',
    website: '',
    status: 'pending',
    submittedAt: '2026-12-17',
  },
  {
    id: 'app-2',
    business: 'لمسة نور للتجميل',
    ownerName: 'نور الهاشمي',
    phone: '0791234567',
    email: 'noor@example.com',
    categories: ['beauty'],
    cityId: 'amman',
    licenceKind: 'freelance',
    licenceNumber: 'JO-55821',
    licenceExpiry: '2027-04-01',
    licenceDoc: true,
    businessPhotos: 3,
    workPhotos: 9,
    womenRun: true,
    short: 'مكياج عرائس وتسريحات بفريق نسائي بالكامل',
    website: '',
    status: 'pending',
    submittedAt: '2026-12-18',
  },
  {
    id: 'app-3',
    business: 'زفة الشرقية',
    ownerName: 'علي الدوسري',
    phone: '0539876543',
    email: 'zaffa@example.com',
    categories: ['bands'],
    cityId: 'dammam',
    licenceKind: 'trade',
    licenceNumber: '',
    licenceExpiry: '',
    licenceDoc: false,
    businessPhotos: 1,
    workPhotos: 5,
    womenRun: false,
    short: 'زفات حية وفرقة عرضة',
    website: '',
    status: 'pending',
    submittedAt: '2026-12-19',
  },
];

/** A past-client review a vendor imports at launch; an admin checks it with the client first. */
export type ImportedReview = {
  id: string;
  vendorId: string;
  clientName: string;
  clientPhone: string;
  eventDate: string;
  rating: number;
  body: string;
  status: 'pending' | 'approved' | 'rejected';
};

export const MAX_IMPORTED_REVIEWS = 5;

export const SAMPLE_IMPORTS: ImportedReview[] = [
  {
    id: 'ir-1',
    vendorId: 'hall-1',
    clientName: 'أم سلطان',
    clientPhone: '0559876543',
    eventDate: '2026-04-18',
    rating: 5,
    body: 'أقمنا حفل ابنتي في القاعة قبل انضمامهم إلى التطبيق، وكانت الخدمة ممتازة والقسم النسائي منفصلًا تمامًا.',
    status: 'pending',
  },
];
