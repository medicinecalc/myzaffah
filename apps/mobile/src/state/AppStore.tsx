import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cityById, citiesIn, regionById, type City, type RegionId } from '../data/regions';
import { setCurrency as applyCurrency, type CurrencyCode } from '../lib/currency';
import { setLang, type Lang } from '../lib/i18n';
import { SAMPLE_HONORS } from '../lib/honors';
import { BUDGET_TEMPLATE, type BudgetLine, type EventType } from '../data/planning';
import { SAMPLE_GUESTS, type Household } from '../data/guests';
import { SAMPLE_REVIEWS, VENDORS, type MediaItem, type Review, type Vendor } from '../data/vendors';

export type Session =
  | { kind: 'couple'; name: string; contact: string }
  | { kind: 'vendor'; vendorId: string; contact: string }
  | null;

export type Wedding = {
  cityId: string;
  date: string | null; // ISO date
  events: EventType[];
  /** Asked every time; default is together (not separate). */
  halls: 'together' | 'separate';
  budgetRange: string | null;
};

export type CouplePhoto = { id: string; vendorId: string; uri: string; author: string; status: 'pending' | 'approved' };

export type VendorEdits = {
  short?: string;
  travelKm?: number;
  uploads?: (MediaItem & { showsPeople: boolean; consent: boolean; status: 'pending' | 'approved' })[];
};

export type ChatMessage = { id: string; from: 'couple' | 'vendor'; text: string; at: string; flagged?: boolean };

export type DisputeReason = 'not_customer' | 'insulting' | 'wrong_vendor' | 'false_claims';

type State = {
  session: Session;
  region: RegionId;
  /** City picked at the top of the app; vendors are searched around it. Null means the country's first city. */
  cityId: string | null;
  /** Interface language; Arabic is the default. */
  language: Lang;
  /** Currency prices are shown in. Defaults to the chosen country's own currency. */
  currency: CurrencyCode;
  wedding: Wedding | null;
  favorites: string[];
  checklistDone: string[];
  budget: BudgetLine[];
  reviews: Review[];
  couplePhotos: CouplePhoto[];
  vendorEdits: Record<string, VendorEdits>;
  /** Bookings confirmed through the app, per vendor (sample values for the demo vendor). */
  bookings: Record<string, number>;
  application: 'none' | 'submitted';
  guests: Household[];
  chats: Record<string, ChatMessage[]>;
  quoteRequests: string[];
  /** Leads the vendor has answered with a quote. */
  quotedLeads: string[];
  /** Years each vendor was given al-Dana, the yearly honor granted by an admin. */
  honors: Record<string, number[]>;
};

const INITIAL: State = {
  session: null,
  region: 'SA',
  cityId: null,
  language: 'ar',
  currency: 'SAR',
  wedding: null,
  favorites: [],
  checklistDone: [],
  budget: BUDGET_TEMPLATE,
  reviews: SAMPLE_REVIEWS,
  couplePhotos: [],
  vendorEdits: {},
  bookings: { 'flor-1': 14 },
  application: 'none',
  guests: SAMPLE_GUESTS,
  chats: {
    'flor-1': [
      { id: 'c1', from: 'couple', text: 'السلام عليكم، نبي تنسيق زهور لليلة الزفاف بألوان أبيض وذهبي.', at: '2026-12-15T18:02:00' },
      { id: 'c2', from: 'vendor', text: 'وعليكم السلام، مبروك مقدمًا! كم عدد الطاولات وما تاريخ الحفل؟', at: '2026-12-15T18:20:00' },
    ],
  },
  quoteRequests: [],
  quotedLeads: [],
  honors: SAMPLE_HONORS,
};

// Phone numbers, WhatsApp links, emails or social handles shared before a booking
// break the vendor agreement, so they are masked and flagged for review.
const CONTACT_PATTERN = /(\+?[0-9٠-٩][0-9٠-٩\s-]{6,}[0-9٠-٩])|(wa\.me|whatsapp|واتس|واتساب)|(\S+@\S+\.\S+)|(@[A-Za-z0-9_.]{3,})|(snap|سناب|instagram|انستقرام)/i;

export function maskContacts(text: string): { text: string; flagged: boolean } {
  if (!CONTACT_PATTERN.test(text)) return { text, flagged: false };
  const global = new RegExp(CONTACT_PATTERN.source, 'gi');
  return { text: text.replace(global, '•••'), flagged: true };
}

export const FREE_BOOKINGS = 20;

const STORAGE_KEY = 'myzaffah-state-v1';

type Store = State & {
  ready: boolean;
  signInCouple: (name: string, contact: string) => void;
  signInVendor: (vendorId: string, contact: string) => void;
  signOut: () => void;
  setRegion: (r: RegionId) => void;
  /** Picks a city, switching to its country (and that country's currency) when needed. */
  setCity: (cityId: string) => void;
  /** The city everything is shown around: the picked one, else the wedding's, else the country's first. */
  city: City;
  setLanguage: (l: Lang) => void;
  setCurrency: (c: CurrencyCode) => void;
  saveWedding: (w: Wedding) => void;
  toggleFavorite: (vendorId: string) => void;
  toggleTask: (taskId: string) => void;
  updateBudget: (id: string, patch: Partial<BudgetLine>) => void;
  addReview: (r: Omit<Review, 'id' | 'date' | 'dispute'>) => void;
  myReviewFor: (vendorId: string) => Review | undefined;
  addCouplePhoto: (vendorId: string, uri: string) => void;
  disputeReview: (reviewId: string, reason: DisputeReason, note: string) => void;
  replyToReview: (reviewId: string, reply: string) => void;
  updateVendorShort: (vendorId: string, short: string) => void;
  updateVendorTravel: (vendorId: string, km: number) => void;
  addVendorUpload: (vendorId: string, item: { uri: string; kind: 'photo' | 'video'; showsPeople: boolean; consent: boolean }) => void;
  submitApplication: () => void;
  addGuest: (h: Omit<Household, 'id' | 'sent' | 'rsvp'>) => void;
  sendInvites: (ids: string[]) => void;
  setRsvp: (id: string, rsvp: Household['rsvp']) => void;
  sendMessage: (vendorId: string, from: ChatMessage['from'], text: string) => { flagged: boolean };
  requestQuote: (vendorId: string) => void;
  quoteLead: (leadId: string) => void;
  getVendor: (id: string) => Vendor | undefined;
  reviewsFor: (vendorId: string) => Review[];
  ratingFor: (vendorId: string) => { rating: number; count: number };
  /** Years the vendor was honored, newest first. */
  honorsFor: (vendorId: string) => number[];
  grantHonor: (vendorId: string, year: number) => void;
  revokeHonor: (vendorId: string, year: number) => void;
};

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(INITIAL);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) setState({ ...INITIAL, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const patch = useCallback((fn: (s: State) => Partial<State>) => setState((s) => ({ ...s, ...fn(s) })), []);

  const getVendor = useCallback(
    (id: string) => {
      const base = VENDORS.find((x) => x.id === id);
      if (!base) return undefined;
      const edits = state.vendorEdits[id];
      if (!edits) return base;
      const approvedUploads = (edits.uploads ?? []).filter((u) => u.status === 'approved');
      return { ...base, short: edits.short ?? base.short, travelKm: edits.travelKm ?? base.travelKm, media: [...approvedUploads, ...base.media] };
    },
    [state.vendorEdits],
  );

  const reviewsFor = useCallback(
    (vendorId: string) =>
      state.reviews
        .filter((r) => r.vendorId === vendorId && r.dispute !== 'removed')
        .sort((a, b) => b.date.localeCompare(a.date)),
    [state.reviews],
  );

  const ratingFor = useCallback(
    (vendorId: string) => {
      const base = VENDORS.find((x) => x.id === vendorId);
      if (!base) return { rating: 0, count: 0 };
      const mine = state.reviews.filter((r) => r.vendorId === vendorId && r.id.startsWith('u-') && r.dispute !== 'removed');
      const total = base.rating * base.ratingCount + mine.reduce((s, r) => s + r.rating, 0);
      const count = base.ratingCount + mine.length;
      return { rating: total / count, count };
    },
    [state.reviews],
  );

  setLang(state.language);
  applyCurrency(state.currency);

  const pick = (id?: string | null) => {
    const c = id ? cityById(id) : undefined;
    return c && c.region === state.region ? c : undefined;
  };
  const currentCity = pick(state.cityId) ?? pick(state.wedding?.cityId) ?? citiesIn(state.region)[0];

  const store = useMemo<Store>(
    () => ({
      ...state,
      ready,
      honorsFor: (vendorId) => [...(state.honors[vendorId] ?? [])].sort((a, b) => b - a),
      grantHonor: (vendorId, year) =>
        patch((s) => ({ honors: { ...s.honors, [vendorId]: [...new Set([...(s.honors[vendorId] ?? []), year])] } })),
      revokeHonor: (vendorId, year) =>
        patch((s) => ({ honors: { ...s.honors, [vendorId]: (s.honors[vendorId] ?? []).filter((y) => y !== year) } })),
      signInCouple: (name, contact) => patch(() => ({ session: { kind: 'couple', name, contact } })),
      signInVendor: (vendorId, contact) => patch(() => ({ session: { kind: 'vendor', vendorId, contact } })),
      signOut: () => patch(() => ({ session: null })),
      // Picking a country also switches to that country's currency; the person can change it after.
      setRegion: (region) => patch(() => ({ region, cityId: null, currency: regionById(region).currency })),
      setCity: (id) =>
        patch((s) => {
          const c = cityById(id);
          if (!c) return {};
          // A new country also brings its own currency; the same country keeps the person's chosen currency.
          return c.region === s.region ? { cityId: id } : { cityId: id, region: c.region, currency: regionById(c.region).currency };
        }),
      city: currentCity,
      setLanguage: (language) => patch(() => ({ language })),
      setCurrency: (currency) => patch(() => ({ currency })),
      saveWedding: (wedding) => patch(() => ({ wedding })),
      toggleFavorite: (id) =>
        patch((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
      toggleTask: (id) =>
        patch((s) => ({ checklistDone: s.checklistDone.includes(id) ? s.checklistDone.filter((t) => t !== id) : [...s.checklistDone, id] })),
      updateBudget: (id, p) => patch((s) => ({ budget: s.budget.map((b) => (b.id === id ? { ...b, ...p } : b)) })),
      addReview: (r) =>
        patch((s) => ({
          reviews: [
            { ...r, id: `u-${Date.now()}`, date: new Date().toISOString().slice(0, 10), dispute: 'none' },
            ...s.reviews.filter((x) => !(x.vendorId === r.vendorId && x.id.startsWith('u-'))),
          ],
        })),
      myReviewFor: (vendorId) => state.reviews.find((r) => r.vendorId === vendorId && r.id.startsWith('u-')),
      addCouplePhoto: (vendorId, uri) =>
        patch((s) => ({
          couplePhotos: [
            { id: `cp-${Date.now()}`, vendorId, uri, author: s.session?.kind === 'couple' ? s.session.name : 'ضيف', status: 'pending' },
            ...s.couplePhotos,
          ],
        })),
      disputeReview: (reviewId) =>
        patch((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, dispute: 'under_review' } : r)) })),
      replyToReview: (reviewId, reply) =>
        patch((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, vendorReply: reply } : r)) })),
      updateVendorShort: (vendorId, short) =>
        patch((s) => ({ vendorEdits: { ...s.vendorEdits, [vendorId]: { ...s.vendorEdits[vendorId], short } } })),
      updateVendorTravel: (vendorId, travelKm) =>
        patch((s) => ({ vendorEdits: { ...s.vendorEdits, [vendorId]: { ...s.vendorEdits[vendorId], travelKm } } })),
      addVendorUpload: (vendorId, item) =>
        patch((s) => {
          const prev = s.vendorEdits[vendorId] ?? {};
          const upload = {
            id: `up-${Date.now()}`,
            kind: item.kind,
            uri: item.uri,
            seed: 1,
            showsPeople: item.showsPeople,
            consent: item.consent,
            status: 'pending' as const,
          };
          return { vendorEdits: { ...s.vendorEdits, [vendorId]: { ...prev, uploads: [upload, ...(prev.uploads ?? [])] } } };
        }),
      submitApplication: () => patch(() => ({ application: 'submitted' })),
      addGuest: (h) => patch((s) => ({ guests: [{ ...h, id: `g-${Date.now()}`, sent: false, rsvp: 'pending' }, ...s.guests] })),
      sendInvites: (ids) => patch((s) => ({ guests: s.guests.map((g) => (ids.includes(g.id) ? { ...g, sent: true } : g)) })),
      setRsvp: (id, rsvp) => patch((s) => ({ guests: s.guests.map((g) => (g.id === id ? { ...g, rsvp } : g)) })),
      sendMessage: (vendorId, from, raw) => {
        const { text, flagged } = maskContacts(raw.trim());
        const msg: ChatMessage = { id: `m-${Date.now()}`, from, text, at: new Date().toISOString(), flagged };
        patch((s) => ({ chats: { ...s.chats, [vendorId]: [...(s.chats[vendorId] ?? []), msg] } }));
        return { flagged };
      },
      requestQuote: (vendorId) =>
        patch((s) => ({
          quoteRequests: s.quoteRequests.includes(vendorId) ? s.quoteRequests : [...s.quoteRequests, vendorId],
          chats: {
            ...s.chats,
            [vendorId]: [
              ...(s.chats[vendorId] ?? []),
              { id: `q-${Date.now()}`, from: 'couple', text: 'طلبنا عرض سعر لفرحنا. نتطلع لعرضكم.', at: new Date().toISOString() },
            ],
          },
        })),
      quoteLead: (id) => patch((s) => ({ quotedLeads: s.quotedLeads.includes(id) ? s.quotedLeads : [...s.quotedLeads, id] })),
      getVendor,
      reviewsFor,
      ratingFor,
    }),
    [state, ready, patch, getVendor, reviewsFor, ratingFor],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside AppStoreProvider');
  return s;
}
