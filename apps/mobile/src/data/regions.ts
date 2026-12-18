import type { CurrencyCode } from '../lib/currency';
import type { LatLng } from '../lib/geo';

export type RegionId = 'SA' | 'AE' | 'JO' | 'IQ';

export type City = { id: string; name: string; region: RegionId; center: LatLng };

export type Region = {
  id: RegionId;
  name: string;
  /** The country's own currency: prices are stored in it and it is the default choice. */
  currency: CurrencyCode;
  /** Greeting in the local dialect. MSA is used everywhere else for now. */
  greeting: string;
};

export const REGIONS: Region[] = [
  { id: 'SA', name: 'السعودية', currency: 'SAR', greeting: 'حيّاكم الله' },
  { id: 'AE', name: 'الإمارات', currency: 'AED', greeting: 'مرحبا بكم' },
  { id: 'JO', name: 'الأردن', currency: 'JOD', greeting: 'أهلين فيكم' },
  { id: 'IQ', name: 'العراق', currency: 'IQD', greeting: 'هلا بيكم' },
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
];

export const DISTANCE_OPTIONS = [10, 25, 50, 100];

export const regionById = (id: RegionId) => REGIONS.find((r) => r.id === id)!;
export const cityById = (id: string) => CITIES.find((c) => c.id === id);
export const citiesIn = (region: RegionId) => CITIES.filter((c) => c.region === region);
