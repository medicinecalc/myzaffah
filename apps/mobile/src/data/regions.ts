import type { CurrencyCode } from '../lib/currency';
import type { LatLng } from '../lib/geo';

export type RegionId = 'SA' | 'AE' | 'JO' | 'IQ' | 'BH' | 'KW' | 'OM' | 'LB' | 'QA';

export type City = { id: string; name: string; region: RegionId; center: LatLng };

export type Region = {
  id: RegionId;
  name: string;
  /** The country's own currency: prices are stored in it and it is the default choice. */
  currency: CurrencyCode;
  /** Greeting on the home page. sam chose formal Arabic (فصحى) for every country. */
  greeting: string;
};

export const REGIONS: Region[] = [
  { id: 'SA', name: 'السعودية', currency: 'SAR', greeting: 'أهلًا وسهلًا بكم' },
  { id: 'AE', name: 'الإمارات', currency: 'AED', greeting: 'أهلًا وسهلًا بكم' },
  { id: 'JO', name: 'الأردن', currency: 'JOD', greeting: 'أهلًا وسهلًا بكم' },
  { id: 'IQ', name: 'العراق', currency: 'IQD', greeting: 'أهلًا وسهلًا بكم' },
  { id: 'KW', name: 'الكويت', currency: 'KWD', greeting: 'أهلًا وسهلًا بكم' },
  { id: 'QA', name: 'قطر', currency: 'QAR', greeting: 'أهلًا وسهلًا بكم' },
  { id: 'BH', name: 'البحرين', currency: 'BHD', greeting: 'أهلًا وسهلًا بكم' },
  { id: 'OM', name: 'عُمان', currency: 'OMR', greeting: 'أهلًا وسهلًا بكم' },
  // Weddings in Lebanon are priced in US dollars, so prices are stored and shown in USD by default; LBP stays selectable.
  { id: 'LB', name: 'لبنان', currency: 'USD', greeting: 'أهلًا وسهلًا بكم' },
];

export const CITIES: City[] = [
  { id: 'riyadh', name: 'الرياض', region: 'SA', center: { lat: 24.7136, lng: 46.6753 } },
  { id: 'jeddah', name: 'جدة', region: 'SA', center: { lat: 21.5433, lng: 39.1728 } },
  { id: 'dammam', name: 'الدمام', region: 'SA', center: { lat: 26.4207, lng: 50.0888 } },
  { id: 'dubai', name: 'دبي', region: 'AE', center: { lat: 25.2048, lng: 55.2708 } },
  { id: 'abudhabi', name: 'أبوظبي', region: 'AE', center: { lat: 24.4539, lng: 54.3773 } },
  { id: 'amman', name: 'عمّان', region: 'JO', center: { lat: 31.9454, lng: 35.9284 } },
  { id: 'irbid', name: 'إربد', region: 'JO', center: { lat: 32.5556, lng: 35.85 } },
  { id: 'baghdad', name: 'بغداد', region: 'IQ', center: { lat: 33.3152, lng: 44.3661 } },
  { id: 'erbil', name: 'أربيل', region: 'IQ', center: { lat: 36.1911, lng: 44.0092 } },
  { id: 'kuwaitcity', name: 'مدينة الكويت', region: 'KW', center: { lat: 29.3759, lng: 47.9774 } },
  { id: 'hawalli', name: 'حولي', region: 'KW', center: { lat: 29.3328, lng: 48.0286 } },
  { id: 'ahmadi', name: 'الأحمدي', region: 'KW', center: { lat: 29.0769, lng: 48.0839 } },
  { id: 'doha', name: 'الدوحة', region: 'QA', center: { lat: 25.2854, lng: 51.531 } },
  { id: 'wakrah', name: 'الوكرة', region: 'QA', center: { lat: 25.1715, lng: 51.6034 } },
  { id: 'manama', name: 'المنامة', region: 'BH', center: { lat: 26.2285, lng: 50.586 } },
  { id: 'muharraq', name: 'المحرق', region: 'BH', center: { lat: 26.2572, lng: 50.6119 } },
  { id: 'muscat', name: 'مسقط', region: 'OM', center: { lat: 23.588, lng: 58.3829 } },
  { id: 'salalah', name: 'صلالة', region: 'OM', center: { lat: 17.0151, lng: 54.0924 } },
  { id: 'sohar', name: 'صحار', region: 'OM', center: { lat: 24.3461, lng: 56.7075 } },
  { id: 'beirut', name: 'بيروت', region: 'LB', center: { lat: 33.8938, lng: 35.5018 } },
  { id: 'tripoli', name: 'طرابلس', region: 'LB', center: { lat: 34.4367, lng: 35.8497 } },
  { id: 'jounieh', name: 'جونيه', region: 'LB', center: { lat: 33.9808, lng: 35.6178 } },
];

export const DISTANCE_OPTIONS = [10, 25, 50, 100];

export const regionById = (id: RegionId) => REGIONS.find((r) => r.id === id)!;
export const cityById = (id: string) => CITIES.find((c) => c.id === id);
/** The currency a vendor in this city prices in (its country's own). */
export const currencyOfCity = (cityId: string) => regionById(cityById(cityId)!.region).currency;
export const citiesIn = (region: RegionId) => CITIES.filter((c) => c.region === region);
