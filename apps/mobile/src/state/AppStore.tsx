import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cityById, citiesIn, regionById, type City, type RegionId } from '../data/regions';
import { setCurrency as applyCurrency, type CurrencyCode } from '../lib/currency';
import { setLang, type Lang } from '../lib/i18n';
import { SAMPLE_HONORS } from '../lib/honors';
import { SAMPLE_TABLES, TIMELINE_TEMPLATE, type EventType, type Invitation, type SeatTable, type TimelineItem } from '../data/planning';
import { SAMPLE_BOOKINGS, type Booking, type ProblemReason } from '../data/bookings';
import { MAX_IMPORTED_REVIEWS, SAMPLE_ADMINS, SAMPLE_APPLICATIONS, SAMPLE_IMPORTS, type Admin, type ImportedReview, type VendorApplication } from '../data/admin';
import type { Article } from '../data/articles';
import { SAMPLE_GUESTS, type Household } from '../data/guests';
import { SAMPLE_REVIEWS, VENDORS, type MediaItem, type Review, type Vendor } from '../data/vendors';

export type Session =
  | { kind: 'couple'; name: string; contact: string; phone?: string; email?: string }
  | { kind: 'vendor'; vendorId: string; contact: string }
  | { kind: 'admin'; adminId: string; contact: string }
  | null;

/** Someone the account owner invited to plan with them, with edit or view-only access. */
export type TeamMember = { id: string; name: string; contact: string; relation: string; role: 'edit' | 'view'; status: 'invited' | 'joined' };

export type Wedding = {
  cityId: string;
  date: string | null; // ISO date
  events: EventType[];
  /** Asked every time; default is together (not separate). */
  halls: 'together' | 'separate';
};

export type CouplePhoto = { id: string; vendorId: string; uri: string; author: string; status: 'pending' | 'approved' };

export type VendorEdits = {
  short?: string;
  travelKm?: number;
  videoLinks?: string[];
  policy?: string;
  priceOnRequest?: boolean;
  uploads?: (MediaItem & { showsPeople: boolean; consent: boolean; status: 'pending' | 'approved' })[];
};

export type ChatMessage = {
  id: string;
  from: 'couple' | 'vendor';
  text: string;
  at: string;
  flagged?: boolean;
  /** A photo the person attached (inspiration, a sample, the venue). */
  uri?: string;
  /** A booking offer from the vendor, shown as a card the couple can accept. */
  bookingId?: string;
};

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
  timeline: TimelineItem[];
  tables: SeatTable[];
  invitation: Invitation | null;
  team: TeamMember[];
  bookingList: Booking[];
  admins: Admin[];
  applications: VendorApplication[];
  importedReviews: ImportedReview[];
  /** Vendors an admin marked (or unmarked) as Founding Vendors, overriding the sample data. */
  founding: Record<string, boolean>;
  /** Years whose al-Dana honorees have been announced (articles published and vendors emailed). */
  announced: number[];
  /** Articles admins wrote in the app. */
  customArticles: Article[];
  /** Paid extras the couple asked for (printed cards, live streaming). */
  extras: string[];
  reviews: Review[];
  couplePhotos: CouplePhoto[];
  vendorEdits: Record<string, VendorEdits>;
  /** Bookings already counted toward each vendor's free 20 (sample value for the demo vendor). */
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
  timeline: TIMELINE_TEMPLATE,
  tables: SAMPLE_TABLES,
  invitation: null,
  team: [{ id: 'tm-1', name: 'أم العروس', contact: '0501231234', relation: 'والدة العروس', role: 'edit', status: 'joined' }],
  bookingList: SAMPLE_BOOKINGS,
  admins: SAMPLE_ADMINS,
  applications: SAMPLE_APPLICATIONS,
  importedReviews: SAMPLE_IMPORTS,
  founding: {},
  announced: [],
  customArticles: [],
  extras: [],
  reviews: SAMPLE_REVIEWS,
  couplePhotos: [],
  vendorEdits: {},
  bookings: { 'flor-1': 14 },
  application: 'none',
  guests: SAMPLE_GUESTS,
  chats: {
    'flor-1': [
      { id: 'c1', from: 'couple', text: 'السلام عليكم، نريد تنسيق زهور لليلة الزفاف بلونين: الأبيض والذهبي.', at: '2026-12-15T18:02:00' },
      { id: 'c2', from: 'vendor', text: 'وعليكم السلام، مبارك مقدمًا! كم عدد الطاولات، وما تاريخ الحفل؟', at: '2026-12-15T18:20:00' },
      { id: 'c3', from: 'couple', text: 'عشرون طاولة، والحفل في ١٤ مارس.', at: '2026-12-15T18:31:00' },
      { id: 'c4', from: 'vendor', text: 'أرسلنا لكم عرض الحجز بالتفاصيل وسياسة الإلغاء.', at: '2026-12-16T10:05:00', bookingId: 'bk-2' },
    ],
    'photo-1': [
      { id: 'p1', from: 'couple', text: 'شكرًا لتأكيد الحجز. هل يمكن أن نتحدث هاتفيًا عن جدول التصوير؟', at: '2026-12-10T20:00:00' },
      { id: 'p2', from: 'vendor', text: 'بالتأكيد، رقمي 0551112233، وأنا متاحة مساءً.', at: '2026-12-10T20:12:00' },
    ],
  },
  quoteRequests: [],
  quotedLeads: [],
  honors: SAMPLE_HONORS,
};

// Phone numbers, WhatsApp links, emails or social handles shared before a booking
// break the vendor agreement, so they are masked and flagged for review. Web links are hidden too.
const CONTACT_PATTERN = /(\+?[0-9٠-٩][0-9٠-٩\s-]{6,}[0-9٠-٩])|(wa\.me|whatsapp|واتس|واتساب)|(\S+@\S+\.\S+)|(@[A-Za-z0-9_.]{3,})|(snap|سناب|instagram|انستقرام)|(https?:\/\/\S+|www\.\S+|\b[a-z0-9-]+\.(?:com|net|org|sa|ae|jo|iq|kw|qa|bh|om|lb|me|co)\b\S*)/i;

export function maskContacts(text: string): { text: string; flagged: boolean } {
  if (!CONTACT_PATTERN.test(text)) return { text, flagged: false };
  const global = new RegExp(CONTACT_PATTERN.source, 'gi');
  return { text: text.replace(global, '•••'), flagged: true };
}

export const FREE_BOOKINGS = 20;

// v2: bookings, admin area and planning tools changed the saved shape, so older saved data is not reused.
const STORAGE_KEY = 'myzaffah-state-v2';

type Store = State & {
  ready: boolean;
  signInCouple: (name: string, contact: string, extra?: { phone?: string; email?: string }) => void;
  signInVendor: (vendorId: string, contact: string) => void;
  signOut: () => void;
  /** Removes the couple's wedding, guests, chats and plans from this device and signs out. */
  deleteAccount: () => void;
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
  /** True when the couple and this vendor have a booking confirmed in the app. */
  hasBooking: (vendorId: string) => boolean;
  sendOffer: (vendorId: string, offer: { date: string; packageName: string; price: number; payment: Booking['payment'] }) => void;
  respondToOffer: (bookingId: string, accept: boolean) => void;
  reportProblem: (bookingId: string, reason: ProblemReason, note: string) => void;
  escalateProblem: (bookingId: string) => void;
  resolveProblem: (bookingId: string) => void;
  sendPhoto: (vendorId: string, from: ChatMessage['from'], uri: string) => void;
  setTimeline: (items: TimelineItem[]) => void;
  setTables: (tables: SeatTable[]) => void;
  saveInvitation: (inv: Invitation) => void;
  inviteToTeam: (m: Omit<TeamMember, 'id' | 'status'>) => void;
  setTeamRole: (id: string, role: TeamMember['role']) => void;
  removeFromTeam: (id: string) => void;
  submitVendorApplication: (a: Omit<VendorApplication, 'id' | 'status' | 'submittedAt'>) => void;
  reviewApplication: (id: string, status: VendorApplication['status'], note?: string) => void;
  importReview: (r: Omit<ImportedReview, 'id' | 'status'>) => boolean;
  reviewImported: (id: string, approve: boolean) => void;
  isFounding: (vendorId: string) => boolean;
  setFounding: (vendorId: string, on: boolean) => void;
  signInAdmin: (adminId: string, contact: string) => void;
  addAdmin: (name: string, contact: string) => void;
  removeAdmin: (id: string) => void;
  announceHonors: (year: number) => void;
  publishArticle: (a: Article) => void;
  toggleExtra: (id: string) => void;
  addReview: (r: Omit<Review, 'id' | 'date' | 'dispute' | 'source' | 'verifiedBooking'>) => void;
  myReviewFor: (vendorId: string) => Review | undefined;
  addCouplePhoto: (vendorId: string, uri: string) => void;
  disputeReview: (reviewId: string, reason: DisputeReason, note: string) => void;
  settleDispute: (reviewId: string, remove: boolean) => void;
  replyToReview: (reviewId: string, reply: string) => void;
  updateVendorShort: (vendorId: string, short: string) => void;
  updateVendorTravel: (vendorId: string, km: number) => void;
  updateVendorDetails: (vendorId: string, d: Pick<VendorEdits, 'videoLinks' | 'policy' | 'priceOnRequest'>) => void;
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
      return {
        ...base,
        short: edits.short ?? base.short,
        travelKm: edits.travelKm ?? base.travelKm,
        videoLinks: edits.videoLinks ?? base.videoLinks,
        policy: edits.policy ?? base.policy,
        priceOnRequest: edits.priceOnRequest ?? base.priceOnRequest,
        media: [...approvedUploads, ...base.media],
      };
    },
    [state.vendorEdits],
  );

  const hasBooking = useCallback(
    (vendorId: string) => state.bookingList.some((b) => b.vendorId === vendorId && (b.status === 'confirmed' || b.status === 'completed')),
    [state.bookingList],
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
      const mine = state.reviews.filter((r) => r.vendorId === vendorId && (r.id.startsWith('u-') || r.id.startsWith('imp-')) && r.dispute !== 'removed');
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
      signInCouple: (name, contact, extra) => patch(() => ({ session: { kind: 'couple', name, contact, ...extra } })),
      signInAdmin: (adminId, contact) => patch(() => ({ session: { kind: 'admin', adminId, contact } })),
      hasBooking,
      sendOffer: (vendorId, o) =>
        patch((s) => {
          const vendor = VENDORS.find((x) => x.id === vendorId);
          const id = `bk-${Date.now()}`;
          const booking: Booking = {
            id,
            vendorId,
            coupleName: 'سارة وفهد',
            date: o.date,
            packageName: o.packageName,
            price: o.price,
            payment: o.payment,
            policy: vendor?.policy ?? '',
            status: 'offered',
            createdAt: new Date().toISOString().slice(0, 10),
          };
          const msg: ChatMessage = { id: `m-${Date.now()}`, from: 'vendor', text: 'أرسلنا لكم عرض الحجز بالتفاصيل وسياسة الإلغاء.', at: new Date().toISOString(), bookingId: id };
          return { bookingList: [booking, ...s.bookingList], chats: { ...s.chats, [vendorId]: [...(s.chats[vendorId] ?? []), msg] } };
        }),
      respondToOffer: (bookingId, accept) =>
        patch((s) => {
          const b = s.bookingList.find((x) => x.id === bookingId);
          if (!b) return {};
          const msg: ChatMessage = {
            id: `m-${Date.now()}`,
            from: 'couple',
            text: accept ? 'قبلنا عرض الحجز. شكرًا لكم!' : 'نعتذر، لن نكمل هذا العرض.',
            at: new Date().toISOString(),
          };
          return {
            bookingList: s.bookingList.map((x) => (x.id === bookingId ? { ...x, status: accept ? 'confirmed' : 'declined' } : x)),
            bookings: accept ? { ...s.bookings, [b.vendorId]: (s.bookings[b.vendorId] ?? 0) + 1 } : s.bookings,
            chats: { ...s.chats, [b.vendorId]: [...(s.chats[b.vendorId] ?? []), msg] },
          };
        }),
      reportProblem: (bookingId, reason, note) =>
        patch((s) => ({
          bookingList: s.bookingList.map((x) =>
            x.id === bookingId ? { ...x, problem: { reason, note, status: 'with_vendor', at: new Date().toISOString().slice(0, 10) } } : x,
          ),
        })),
      escalateProblem: (bookingId) =>
        patch((s) => ({ bookingList: s.bookingList.map((x) => (x.id === bookingId && x.problem ? { ...x, problem: { ...x.problem, status: 'with_admin' } } : x)) })),
      resolveProblem: (bookingId) =>
        patch((s) => ({ bookingList: s.bookingList.map((x) => (x.id === bookingId && x.problem ? { ...x, problem: { ...x.problem, status: 'resolved' } } : x)) })),
      sendPhoto: (vendorId, from, uri) =>
        patch((s) => ({
          chats: { ...s.chats, [vendorId]: [...(s.chats[vendorId] ?? []), { id: `m-${Date.now()}`, from, text: '', uri, at: new Date().toISOString() }] },
        })),
      setTimeline: (timeline) => patch(() => ({ timeline })),
      setTables: (tables) => patch(() => ({ tables })),
      saveInvitation: (invitation) => patch(() => ({ invitation })),
      inviteToTeam: (m) => patch((s) => ({ team: [...s.team, { ...m, id: `tm-${Date.now()}`, status: 'invited' }] })),
      setTeamRole: (id, role) => patch((s) => ({ team: s.team.map((m) => (m.id === id ? { ...m, role } : m)) })),
      removeFromTeam: (id) => patch((s) => ({ team: s.team.filter((m) => m.id !== id) })),
      submitVendorApplication: (a) =>
        patch((s) => ({
          application: 'submitted',
          applications: [{ ...a, id: `app-${Date.now()}`, status: 'pending', submittedAt: new Date().toISOString().slice(0, 10) }, ...s.applications],
        })),
      reviewApplication: (id, status, note) => patch((s) => ({ applications: s.applications.map((a) => (a.id === id ? { ...a, status, note } : a)) })),
      importReview: (r) => {
        const count = state.importedReviews.filter((x) => x.vendorId === r.vendorId && x.status !== 'rejected').length;
        if (count >= MAX_IMPORTED_REVIEWS) return false;
        patch((s) => ({ importedReviews: [...s.importedReviews, { ...r, id: `ir-${Date.now()}`, status: 'pending' }] }));
        return true;
      },
      reviewImported: (id, approve) =>
        patch((s) => {
          const r = s.importedReviews.find((x) => x.id === id);
          if (!r) return {};
          const importedReviews = s.importedReviews.map((x) => (x.id === id ? { ...x, status: approve ? ('approved' as const) : ('rejected' as const) } : x));
          if (!approve) return { importedReviews };
          const review: Review = {
            id: `imp-${r.id}`,
            vendorId: r.vendorId,
            author: r.clientName,
            rating: r.rating,
            body: r.body,
            date: r.eventDate || new Date().toISOString().slice(0, 10),
            verifiedBooking: false,
            source: 'imported',
            dispute: 'none',
          };
          return { importedReviews, reviews: [review, ...s.reviews] };
        }),
      isFounding: (vendorId) => state.founding[vendorId] ?? !!VENDORS.find((x) => x.id === vendorId)?.founding,
      setFounding: (vendorId, on) => patch((s) => ({ founding: { ...s.founding, [vendorId]: on } })),
      addAdmin: (name, contact) =>
        patch((s) => ({ admins: [...s.admins, { id: `ad-${Date.now()}`, name, contact, role: 'admin', addedAt: new Date().toISOString().slice(0, 10) }] })),
      removeAdmin: (id) => patch((s) => ({ admins: s.admins.filter((a) => a.id !== id || a.role === 'owner') })),
      announceHonors: (year) => patch((s) => ({ announced: s.announced.includes(year) ? s.announced : [...s.announced, year] })),
      publishArticle: (a) => patch((s) => ({ customArticles: [a, ...s.customArticles] })),
      toggleExtra: (id) => patch((s) => ({ extras: s.extras.includes(id) ? s.extras.filter((x) => x !== id) : [...s.extras, id] })),
      signInVendor: (vendorId, contact) => patch(() => ({ session: { kind: 'vendor', vendorId, contact } })),
      signOut: () => patch(() => ({ session: null })),
      deleteAccount: () => patch((s) => ({ ...INITIAL, language: s.language, region: s.region, currency: s.currency, session: null })),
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
      addReview: (r) =>
        patch((s) => ({
          reviews: [
            { ...r, id: `u-${Date.now()}`, date: new Date().toISOString().slice(0, 10), dispute: 'none', source: 'booking', verifiedBooking: true },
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
      settleDispute: (reviewId, remove) =>
        patch((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, dispute: remove ? 'removed' : 'kept' } : r)) })),
      disputeReview: (reviewId) =>
        patch((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, dispute: 'under_review' } : r)) })),
      replyToReview: (reviewId, reply) =>
        patch((s) => ({ reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, vendorReply: reply } : r)) })),
      updateVendorShort: (vendorId, short) =>
        patch((s) => ({ vendorEdits: { ...s.vendorEdits, [vendorId]: { ...s.vendorEdits[vendorId], short } } })),
      updateVendorDetails: (vendorId, d) => patch((s) => ({ vendorEdits: { ...s.vendorEdits, [vendorId]: { ...s.vendorEdits[vendorId], ...d } } })),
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
        // Contact details are hidden until the couple and vendor have a booking confirmed in the app.
        const { text, flagged } = hasBooking(vendorId) ? { text: raw.trim(), flagged: false } : maskContacts(raw.trim());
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
    [state, ready, patch, getVendor, reviewsFor, ratingFor, hasBooking],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside AppStoreProvider');
  return s;
}
