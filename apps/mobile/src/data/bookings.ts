/**
 * Bookings are confirmed inside the app. The vendor sends an offer in the chat (date, package,
 * price and their own cancellation policy); the couple accepts it, which confirms the booking.
 * Payment can be made in the app or directly to the vendor, but the booking is always recorded here:
 * it unlocks contact details in the chat and lets the couple write a review.
 */
export type BookingStatus = 'offered' | 'confirmed' | 'declined' | 'cancelled' | 'completed';

export type ProblemReason = 'no_show' | 'not_as_agreed' | 'stopped_replying' | 'refund' | 'other';

export type Booking = {
  id: string;
  vendorId: string;
  coupleName: string;
  /** Which couple's chat the booking belongs to. 'me' is the couple signed in on this device. */
  coupleKey: string;
  /** ISO date of the event. */
  date: string;
  packageName: string;
  /** In the vendor's own currency. */
  price: number;
  policy: string;
  payment: 'in_app' | 'direct';
  status: BookingStatus;
  createdAt: string;
  /** A problem the couple reported; it reaches the myzaffah team only after the vendor fails to resolve it. */
  problem?: { reason: ProblemReason; note: string; status: 'with_vendor' | 'with_admin' | 'resolved'; at: string };
};

export const PROBLEM_REASONS: { id: ProblemReason; label: string }[] = [
  { id: 'no_show', label: 'لم يحضر مقدم الخدمة' },
  { id: 'not_as_agreed', label: 'الخدمة لم تكن كما اتُّفق عليه' },
  { id: 'stopped_replying', label: 'توقف عن الرد دون سبب' },
  { id: 'refund', label: 'لم يُرجع المبلغ حسب سياسته' },
  { id: 'other', label: 'سبب آخر' },
];

const POLICY =
  'يُدفع عربون ٣٠٪ لتأكيد الحجز. الإلغاء قبل ٦٠ يومًا من الموعد يسترد العربون كاملًا، وبين ٦٠ و٣٠ يومًا يسترد نصفه، وبعد ذلك لا يُسترد. يمكن تغيير الموعد مرة واحدة دون رسوم حسب التوفر.';

export const SAMPLE_BOOKINGS: Booking[] = [
  {
    id: 'bk-1',
    vendorId: 'photo-1',
    coupleName: 'سارة وفهد',
    coupleKey: 'me',
    date: '2027-03-14',
    packageName: 'الباقة الذهبية',
    price: 10800,
    policy: POLICY,
    payment: 'in_app',
    status: 'confirmed',
    createdAt: '2026-12-10',
  },
  {
    id: 'bk-2',
    vendorId: 'flor-1',
    coupleName: 'سارة وفهد',
    coupleKey: 'me',
    date: '2027-03-14',
    packageName: 'الباقة الأساسية',
    price: 3500,
    policy: POLICY,
    payment: 'direct',
    status: 'offered',
    createdAt: '2026-12-16',
  },
];
