import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type Category = {
  id: string;
  /** Arabic name; shown through t() so English and French get their own. */
  name: string;
  icon: IconName;
  /** true = the vendor travels to the couple (DJ, photographer); false = fixed place (hall, shop). */
  mobile: boolean;
};

/** Vendor categories, in the order sam chose (Dec 2026). */
export const CATEGORIES: Category[] = [
  { id: 'halls', name: 'قاعات الأفراح', icon: 'business', mobile: false },
  { id: 'photographers', name: 'المصورون', icon: 'camera', mobile: true },
  { id: 'catering', name: 'الضيافة والبوفيه', icon: 'restaurant', mobile: true },
  { id: 'dresses', name: 'صالونات العرائس', icon: 'shirt', mobile: false },
  { id: 'planners', name: 'منسقو الحفلات', icon: 'clipboard', mobile: true },
  { id: 'cakes', name: 'كيك الأفراح', icon: 'ice-cream', mobile: true },
  { id: 'parties', name: 'حفلات ما قبل الزفاف', icon: 'wine', mobile: false },
  { id: 'dj', name: 'دي جي', icon: 'disc', mobile: true },
  { id: 'video', name: 'مصورو الفيديو', icon: 'videocam', mobile: true },
  { id: 'rentals', name: 'تأجير مستلزمات الأفراح', icon: 'cube', mobile: true },
  { id: 'beauty', name: 'خدمات التجميل', icon: 'color-palette', mobile: true },
  { id: 'florists', name: 'منسقو الزهور', icon: 'flower', mobile: true },
  { id: 'bands', name: 'فرق الزفة والموسيقى', icon: 'musical-notes', mobile: true },
  { id: 'officiants', name: 'المأذون والاستشارات قبل الزواج', icon: 'book', mobile: true },
  { id: 'photobooth', name: 'ركن التصوير', icon: 'aperture', mobile: true },
  { id: 'transport', name: 'النقل والسيارات', icon: 'car-sport', mobile: true },
  { id: 'jewelers', name: 'المجوهرات والشبكة', icon: 'diamond', mobile: false },
  { id: 'singers', name: 'مطربون وفرق إنشاد', icon: 'mic', mobile: true },
  { id: 'dance', name: 'دروس الرقص', icon: 'body', mobile: false },
  { id: 'decor', name: 'الديكور والكوشة', icon: 'sparkles', mobile: true },
  { id: 'invitations', name: 'بطاقات الدعوة', icon: 'mail', mobile: true },
  { id: 'favors', name: 'التوزيعات والهدايا', icon: 'gift', mobile: true },
  { id: 'travel', name: 'شهر العسل والسفر', icon: 'airplane', mobile: false },
  // Added after sam's quiz answers: cover for the party (cancellation, damage, liability).
  { id: 'insurance', name: 'تأمين الحفلات', icon: 'shield-checkmark', mobile: true },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
