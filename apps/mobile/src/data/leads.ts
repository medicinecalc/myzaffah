// Sample quote requests for the demo vendor. The API will replace this file.
export type Lead = {
  id: string;
  couple: string;
  event: string;
  date: string;
  guests: number;
  message: string;
  status: 'new' | 'quoted' | 'won';
  /** Chat thread for this request (keyed by vendor in the demo). */
  chatVendorId: string;
};

export const SAMPLE_LEADS: Lead[] = [
  { id: 'l1', couple: 'نورة وفيصل', event: 'ليلة الزفاف', date: '١٤ مارس ٢٠٢٧', guests: 400, message: 'نريد تنسيق زهور للكوشة والطاولات باللونين الأبيض والذهبي.', status: 'new', chatVendorId: 'flor-1' },
  { id: 'l2', couple: 'سارة وعبدالله', event: 'الملكة', date: '٢ فبراير ٢٠٢٧', guests: 120, message: 'باقة عروس وتزيين بسيط للمجلس.', status: 'new', chatVendorId: 'flor-1' },
  { id: 'l3', couple: 'ريم ومحمد', event: 'ليلة الحناء', date: '٢٠ يناير ٢٠٢٧', guests: 80, message: 'نحتاج زهور ملونة لجلسة الحناء.', status: 'quoted', chatVendorId: 'flor-1' },
];
