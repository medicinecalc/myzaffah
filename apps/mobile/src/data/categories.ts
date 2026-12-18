import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type Category = {
  id: string;
  name: string;
  group: string;
  icon: IconName;
  /** true = the vendor travels to the couple (DJ, photographer); false = fixed place (hall, shop). */
  mobile: boolean;
  tone: [string, string];
};

export type CategoryGroup = { id: string; name: string };

export const GROUPS: CategoryGroup[] = [
  { id: 'venues', name: 'القاعات والأماكن' },
  { id: 'transport', name: 'النقل' },
  { id: 'photo', name: 'التصوير' },
  { id: 'music', name: 'الموسيقى والترفيه' },
  { id: 'flowers', name: 'الزهور والديكور' },
  { id: 'beauty', name: 'التجميل' },
  { id: 'fashion', name: 'الأزياء' },
  { id: 'food', name: 'الضيافة' },
  { id: 'gifts', name: 'المجوهرات والهدايا' },
  { id: 'invites', name: 'الدعوات والطباعة' },
  { id: 'planning', name: 'التنسيق والسفر' },
];

export const CATEGORIES: Category[] = [
  { id: 'halls', name: 'قاعات الأفراح', group: 'venues', icon: 'business', mobile: false, tone: ['#1F4D3F', '#3E7A66'] },
  { id: 'hotels', name: 'قاعات الفنادق', group: 'venues', icon: 'bed', mobile: false, tone: ['#2C3E50', '#5D7A8C'] },
  { id: 'outdoor', name: 'استراحات ومزارع', group: 'venues', icon: 'leaf', mobile: false, tone: ['#4A6B2F', '#8AA65C'] },
  { id: 'cars', name: 'سيارات الزفاف', group: 'transport', icon: 'car-sport', mobile: true, tone: ['#3A3A3A', '#7A7A7A'] },
  { id: 'buses', name: 'حافلات الضيوف', group: 'transport', icon: 'bus', mobile: true, tone: ['#35556B', '#6E93AD'] },
  { id: 'photographers', name: 'مصورون', group: 'photo', icon: 'camera', mobile: true, tone: ['#5B4636', '#A08166'] },
  { id: 'video', name: 'تصوير فيديو', group: 'photo', icon: 'videocam', mobile: true, tone: ['#4B3F5E', '#8A7BA3'] },
  { id: 'dj', name: 'دي جي', group: 'music', icon: 'disc', mobile: true, tone: ['#2B2147', '#6B4FA0'] },
  { id: 'singers', name: 'مطربون ومطربات', group: 'music', icon: 'mic', mobile: true, tone: ['#6B2737', '#B0596B'] },
  { id: 'zaffa', name: 'فرق الزفة', group: 'music', icon: 'musical-notes', mobile: true, tone: ['#7A2E3A', '#C0715A'] },
  { id: 'bands', name: 'فرق موسيقية', group: 'music', icon: 'musical-note', mobile: true, tone: ['#3F3A6B', '#7C77B0'] },
  { id: 'florists', name: 'منسقو الزهور', group: 'flowers', icon: 'flower', mobile: true, tone: ['#A0526B', '#E2A3B4'] },
  { id: 'kosha', name: 'الكوشة والديكور', group: 'flowers', icon: 'sparkles', mobile: true, tone: ['#B8893B', '#E5C98F'] },
  { id: 'lighting', name: 'الإضاءة', group: 'flowers', icon: 'bulb', mobile: true, tone: ['#8A6A1F', '#D9B860'] },
  { id: 'henna', name: 'نقش الحناء', group: 'beauty', icon: 'hand-left', mobile: true, tone: ['#7B4A26', '#C28B5B'] },
  { id: 'makeup', name: 'مكياج وتسريحات', group: 'beauty', icon: 'color-palette', mobile: true, tone: ['#A0485E', '#DE8FA0'] },
  { id: 'dresses', name: 'فساتين الزفاف', group: 'fashion', icon: 'shirt', mobile: false, tone: ['#8C7B6B', '#D6C8B8'] },
  { id: 'groom', name: 'البشت وبدلات العريس', group: 'fashion', icon: 'shirt-outline', mobile: false, tone: ['#3B3024', '#8A7458'] },
  { id: 'catering', name: 'ضيافة وبوفيه', group: 'food', icon: 'restaurant', mobile: true, tone: ['#8A4B22', '#D08A52'] },
  { id: 'cakes', name: 'كيك وحلويات', group: 'food', icon: 'ice-cream', mobile: true, tone: ['#B0607A', '#EAB0C0'] },
  { id: 'coffee', name: 'قهوجية', group: 'food', icon: 'cafe', mobile: true, tone: ['#5A3A1F', '#9C7048'] },
  { id: 'gold', name: 'ذهب وشبكة', group: 'gifts', icon: 'diamond', mobile: false, tone: ['#9A7420', '#E0BE5E'] },
  { id: 'favors', name: 'توزيعات', group: 'gifts', icon: 'gift', mobile: true, tone: ['#6B5B8A', '#B3A6CF'] },
  { id: 'cards', name: 'بطاقات الدعوة', group: 'invites', icon: 'mail', mobile: true, tone: ['#2F5D62', '#6FA3A8'] },
  { id: 'planners', name: 'منسقو الحفلات', group: 'planning', icon: 'clipboard', mobile: true, tone: ['#1F4D3F', '#B8893B'] },
  { id: 'travel', name: 'شهر العسل', group: 'planning', icon: 'airplane', mobile: false, tone: ['#1E5F8C', '#6FB0D8'] },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const categoriesInGroup = (group: string) => CATEGORIES.filter((c) => c.group === group);
