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
import { SAMPLE_REVIEWS, VENDORS, type MediaItem, type Package, type Review, type Vendor } from '../data/vendors';
import { SAMPLE_CHATS, SAMPLE_THREADS, threadKey, type LeadStatus, type QuoteRequest, type ThreadInfo } from '../data/leads';
import { contactKey } from '../lib/contact';
import { addServerAdmin, backendEnabled, hasServerSession, removeServerAdmin, saveProfile, serverSignOut } from '../lib/auth';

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
  name?: string;
  about?: string;
  short?: string;
  packages?: Package[];
  /** Ids of sample or approved photos the vendor removed from the page. */
  removed?: string[];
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
  /** Confirmed bookings per vendor (sample value for the demo vendor). */
  bookings: Record<string, number>;
  /** Vendor pages created when an admin approved an application on this device. */
  customVendors: Vendor[];
  /** Which vendor page each sign-in contact (phone or email, see contactKey) opens. */
  vendorAccounts: Record<string, string>;
  /** The application sent from this device, so its sender can follow it. */
  myApplicationId: string | null;
  guests: Household[];
  /** Messages per conversation, keyed by threadKey(vendorId, coupleKey). */
  chats: Record<string, ChatMessage[]>;
  threads: Record<string, ThreadInfo>;
  quoteRequests: string[];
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
  customVendors: [],
  // Demo vendor account: sign in to the vendor side with vendor@myzaffah.com and any 6-digit code.
  vendorAccounts: { 'vendor@myzaffah.com': 'flor-1' },
  myApplicationId: null,
  guests: SAMPLE_GUESTS,
  chats: SAMPLE_CHATS,
  threads: SAMPLE_THREADS,
  quoteRequests: ['flor-1'],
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


// v2: bookings, admin area and planning tools changed the saved shape, so older saved data is not reused.
// v3: conversations are per couple and vendor, and approved applications become vendor pages.
const STORAGE_KEY = 'myzaffah-state-v3';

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
  /** True when the couple (this device's couple unless given) and this vendor have a booking confirmed in the app. */
  hasBooking: (vendorId: string, coupleKey?: string) => boolean;
  sendOffer: (vendorId: string, offer: { date: string; packageName: string; price: number; payment: Booking['payment'] }, coupleKey?: string) => void;
  respondToOffer: (bookingId: string, accept: boolean) => void;
  reportProblem: (bookingId: string, reason: ProblemReason, note: string) => void;
  escalateProblem: (bookingId: string) => void;
  resolveProblem: (bookingId: string) => void;
  sendPhoto: (vendorId: string, from: ChatMessage['from'], uri: string, coupleKey?: string) => void;
  setTimeline: (items: TimelineItem[]) => void;
  setTables: (tables: SeatTable[]) => void;
  saveInvitation: (inv: Invitation) => void;
  inviteToTeam: (m: Omit<TeamMember, 'id' | 'status'>) => void;
  setTeamRole: (id: string, role: TeamMember['role']) => void;
  removeFromTeam: (id: string) => void;
  submitVendorApplication: (a: Omit<VendorApplication, 'id' | 'status' | 'submittedAt'>) => void;
  /** Approving creates the vendor page and lets the applicant sign in with the phone or email they applied with. */
  reviewApplication: (id: string, status: VendorApplication['status'], note?: string) => void;
  /** The applicant's answer to a request for more information; the application goes back for review. */
  answerApplication: (id: string, reply: string, photos?: string[]) => void;
  /** Stops following this device's application, to apply again. */
  forgetMyApplication: () => void;
  /** Follows an application on this device, after its sender signed in with its phone or email. */
  followApplication: (id: string) => void;
  /** What a vendor sign-in contact opens: an approved vendor page, or an application still in review. */
  findVendorAccount: (contact: string) => { vendorId?: string; application?: VendorApplication };
  /** Every vendor: the sample ones and those approved on this device. */
  allVendors: Vendor[];
  importReview: (r: Omit<ImportedReview, 'id' | 'status'>) => boolean;
  reviewImported: (id: string, approve: boolean) => void;
  isFounding: (vendorId: string) => boolean;
  setFounding: (vendorId: string, on: boolean) => void;
  signInAdmin: (adminId: string, contact: string) => void;
  /** The admin list as the server has it. */
  replaceAdmins: (admins: Admin[]) => void;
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
  updateVendorDetails: (vendorId: string, d: Pick<VendorEdits, 'videoLinks' | 'policy' | 'priceOnRequest' | 'name' | 'about' | 'packages'>) => void;
  addVendorUpload: (vendorId: string, item: { uri: string; kind: 'photo' | 'video'; showsPeople: boolean; consent: boolean }) => void;
  /** Takes a photo off the vendor's page (or withdraws one waiting for review). */
  removeVendorPhoto: (vendorId: string, mediaId: string) => void;
  /** An admin publishes or turns down a photo a vendor or couple added. */
  reviewVendorUpload: (vendorId: string, uploadId: string, approve: boolean) => void;
  reviewCouplePhoto: (photoId: string, approve: boolean) => void;
  addGuest: (h: Omit<Household, 'id' | 'sent' | 'rsvp'>) => void;
  sendInvites: (ids: string[]) => void;
  setRsvp: (id: string, rsvp: Household['rsvp']) => void;
  sendMessage: (vendorId: string, from: ChatMessage['from'], text: string, coupleKey?: string) => { flagged: boolean };
  /** Starts (or adds to) this device's couple's conversation with a vendor, with what they need. */
  requestQuote: (vendorId: string, request?: QuoteRequest) => void;
  /** This device's couple's conversations, by vendor. */
  myChats: Record<string, ChatMessage[]>;
  /** A vendor's conversations with couples, newest first, with where each one stands. */
  vendorThreads: (vendorId: string) => { key: string; info: ThreadInfo; last?: ChatMessage; status: LeadStatus }[];
  getVendor: (id: string) => Vendor | undefined;
  reviewsFor: (vendorId: string) => Review[];
  ratingFor: (vendorId: string) => { rating: number; count: number };
  /** Years the vendor was honored, newest first. */
  honorsFor: (vendorId: string) => number[];
  grantHonor: (vendorId: string, year: number) => void;
  revokeHonor: (vendorId: string, year: number) => void;
};

const Ctx = createContext<Store | null>(null);

/** Adds the conversation's details the first time a couple and a vendor write to each other. */
function ensureThread(s: State, vendorId: string, coupleKey: string): Record<string, ThreadInfo> {
  const key = threadKey(vendorId, coupleKey);
  if (s.threads[key]) return s.threads;
  const coupleName = coupleKey === 'me' && s.session?.kind === 'couple' ? s.session.name || 'العرسان' : 'العرسان';
  return { ...s.threads, [key]: { vendorId, coupleKey, coupleName, startedAt: new Date().toISOString() } };
}

/** The vendor page an approved application becomes: the vendor fills in packages, policy and more from their dashboard. */
function vendorFromApplication(a: VendorApplication): Vendor {
  const city = cityById(a.cityId)!;
  const id = `v-${Date.now()}`;
  const photos = a.photos ?? [];
  return {
    id,
    categoryId: a.categories[0] ?? 'halls',
    cityId: a.cityId,
    name: a.business,
    short: a.short,
    about: a.short,
    location: { lat: city.center.lat, lng: city.center.lng },
    priceFrom: 0,
    priceOnRequest: true,
    rating: 0,
    ratingCount: 0,
    womenOnlyStaff: a.womenRun,
    licence: { kind: a.licenceKind, verified: true },
    videoLinks: [],
    policy: '',
    media: photos.length
      ? photos.map((uri, i) => ({ id: `${id}-m${i}`, kind: 'photo' as const, seed: i + 3, uri }))
      : [{ id: `${id}-m0`, kind: 'photo' as const, seed: 3 }],
    packages: [],
    joined: new Date().toISOString().slice(0, 10),
  };
}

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
      .finally(async () => {
        // With the server connected, a sign-in saved on this device only counts while the server session is alive.
        if (backendEnabled && !(await hasServerSession())) setState((s) => (s.session ? { ...s, session: null } : s));
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (loaded.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state]);

  const patch = useCallback((fn: (s: State) => Partial<State>) => setState((s) => ({ ...s, ...fn(s) })), []);

  const baseVendors = useMemo(() => [...state.customVendors, ...VENDORS], [state.customVendors]);

  const getVendor = useCallback(
    (id: string) => {
      const base = baseVendors.find((x) => x.id === id);
      if (!base) return undefined;
      const edits = state.vendorEdits[id];
      if (!edits) return base;
      const approvedUploads = (edits.uploads ?? []).filter((u) => u.status === 'approved');
      const removed = new Set(edits.removed ?? []);
      const packages = edits.packages ?? base.packages;
      return {
        ...base,
        name: edits.name?.trim() || base.name,
        about: edits.about ?? base.about,
        packages,
        priceFrom: packages.length ? Math.min(...packages.map((p) => p.price)) : base.priceFrom,
        short: edits.short ?? base.short,
        travelKm: edits.travelKm ?? base.travelKm,
        videoLinks: edits.videoLinks ?? base.videoLinks,
        policy: edits.policy ?? base.policy,
        priceOnRequest: edits.priceOnRequest ?? base.priceOnRequest,
        media: [...approvedUploads, ...base.media].filter((m) => !removed.has(m.id)),
      };
    },
    [state.vendorEdits, baseVendors],
  );

  const allVendors = useMemo(() => baseVendors.map((v) => getVendor(v.id)!), [baseVendors, getVendor]);

  const hasBooking = useCallback(
    (vendorId: string, coupleKey = 'me') =>
      state.bookingList.some((b) => b.vendorId === vendorId && (b.coupleKey ?? 'me') === coupleKey && (b.status === 'confirmed' || b.status === 'completed')),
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
      const base = baseVendors.find((x) => x.id === vendorId);
      if (!base) return { rating: 0, count: 0 };
      const mine = state.reviews.filter((r) => r.vendorId === vendorId && (r.id.startsWith('u-') || r.id.startsWith('imp-')) && r.dispute !== 'removed');
      const total = base.rating * base.ratingCount + mine.reduce((s, r) => s + r.rating, 0);
      const count = base.ratingCount + mine.length;
      return { rating: count ? total / count : 0, count };
    },
    [state.reviews, baseVendors],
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
      signInCouple: (name, contact, extra) => {
        if (backendEnabled) saveProfile('couple', name, extra?.phone).catch(() => {});
        patch(() => ({ session: { kind: 'couple', name, contact, ...extra } }));
      },
      signInAdmin: (adminId, contact) => patch(() => ({ session: { kind: 'admin', adminId, contact } })),
      replaceAdmins: (admins) => patch(() => ({ admins })),
      hasBooking,
      sendOffer: (vendorId, o, coupleKey = 'me') =>
        patch((s) => {
          const vendor = getVendor(vendorId);
          const id = `bk-${Date.now()}`;
          const key = threadKey(vendorId, coupleKey);
          const booking: Booking = {
            id,
            vendorId,
            coupleKey,
            coupleName: s.threads[key]?.coupleName ?? (s.session?.kind === 'couple' ? s.session.name : ''),
            date: o.date,
            packageName: o.packageName,
            price: o.price,
            payment: o.payment,
            policy: vendor?.policy ?? '',
            status: 'offered',
            createdAt: new Date().toISOString().slice(0, 10),
          };
          const msg: ChatMessage = { id: `m-${Date.now()}`, from: 'vendor', text: 'أرسلنا لكم عرض الحجز بالتفاصيل وسياسة الإلغاء.', at: new Date().toISOString(), bookingId: id };
          return { bookingList: [booking, ...s.bookingList], chats: { ...s.chats, [key]: [...(s.chats[key] ?? []), msg] } };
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
          const key = threadKey(b.vendorId, b.coupleKey ?? 'me');
          return {
            bookingList: s.bookingList.map((x) => (x.id === bookingId ? { ...x, status: accept ? 'confirmed' : 'declined' } : x)),
            bookings: accept ? { ...s.bookings, [b.vendorId]: (s.bookings[b.vendorId] ?? 0) + 1 } : s.bookings,
            chats: { ...s.chats, [key]: [...(s.chats[key] ?? []), msg] },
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
      sendPhoto: (vendorId, from, uri, coupleKey = 'me') =>
        patch((s) => {
          const key = threadKey(vendorId, coupleKey);
          return {
            chats: { ...s.chats, [key]: [...(s.chats[key] ?? []), { id: `m-${Date.now()}`, from, text: '', uri, at: new Date().toISOString() }] },
            threads: ensureThread(s, vendorId, coupleKey),
          };
        }),
      setTimeline: (timeline) => patch(() => ({ timeline })),
      setTables: (tables) => patch(() => ({ tables })),
      saveInvitation: (invitation) => patch(() => ({ invitation })),
      inviteToTeam: (m) => patch((s) => ({ team: [...s.team, { ...m, id: `tm-${Date.now()}`, status: 'invited' }] })),
      setTeamRole: (id, role) => patch((s) => ({ team: s.team.map((m) => (m.id === id ? { ...m, role } : m)) })),
      removeFromTeam: (id) => patch((s) => ({ team: s.team.filter((m) => m.id !== id) })),
      submitVendorApplication: (a) =>
        patch((s) => {
          const id = `app-${Date.now()}`;
          return {
            myApplicationId: id,
            applications: [{ ...a, id, status: 'pending', submittedAt: new Date().toISOString().slice(0, 10) }, ...s.applications],
          };
        }),
      reviewApplication: (id, status, note) =>
        patch((s) => {
          const app = s.applications.find((a) => a.id === id);
          if (!app) return {};
          if (status !== 'approved' || app.vendorId) {
            return { applications: s.applications.map((a) => (a.id === id ? { ...a, status, note } : a)) };
          }
          const vendor = vendorFromApplication(app);
          const accounts = { ...s.vendorAccounts };
          for (const c of [app.phone, app.email]) if (c && contactKey(c)) accounts[contactKey(c)] = vendor.id;
          return {
            applications: s.applications.map((a) => (a.id === id ? { ...a, status, note, vendorId: vendor.id } : a)),
            customVendors: [vendor, ...s.customVendors],
            vendorAccounts: accounts,
            founding: s.founding,
          };
        }),
      answerApplication: (id, reply, photos) =>
        patch((s) => ({
          applications: s.applications.map((a) =>
            a.id === id ? { ...a, status: 'pending', reply, photos: photos?.length ? [...(a.photos ?? []), ...photos] : a.photos, workPhotos: a.workPhotos + (photos?.length ?? 0) } : a,
          ),
        })),
      forgetMyApplication: () => patch(() => ({ myApplicationId: null })),
      followApplication: (id) => patch(() => ({ myApplicationId: id })),
      findVendorAccount: (contact) => {
        const key = contactKey(contact);
        if (!key) return {};
        const vendorId = state.vendorAccounts[key];
        if (vendorId && getVendor(vendorId)) return { vendorId };
        const application = state.applications.find((a) => contactKey(a.phone) === key || contactKey(a.email) === key);
        return application ? { application } : {};
      },
      allVendors,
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
      isFounding: (vendorId) => state.founding[vendorId] ?? !!baseVendors.find((x) => x.id === vendorId)?.founding,
      setFounding: (vendorId, on) => patch((s) => ({ founding: { ...s.founding, [vendorId]: on } })),
      addAdmin: (name, contact) =>
        patch((s) => ({ admins: [...s.admins, { id: `ad-${Date.now()}`, name, contact, role: 'admin', addedAt: new Date().toISOString().slice(0, 10) }] })),
      removeAdmin: (id) => {
        const gone = state.admins.find((a) => a.id === id);
        if (backendEnabled && gone && gone.role !== 'owner') removeServerAdmin(gone.contact).catch(() => {});
        patch((s) => ({ admins: s.admins.filter((a) => a.id !== id || a.role === 'owner') }));
      },
      announceHonors: (year) => patch((s) => ({ announced: s.announced.includes(year) ? s.announced : [...s.announced, year] })),
      publishArticle: (a) => patch((s) => ({ customArticles: [a, ...s.customArticles] })),
      toggleExtra: (id) => patch((s) => ({ extras: s.extras.includes(id) ? s.extras.filter((x) => x !== id) : [...s.extras, id] })),
      signInVendor: (vendorId, contact) => {
        if (backendEnabled) saveProfile('vendor', vendorId).catch(() => {});
        patch(() => ({ session: { kind: 'vendor', vendorId, contact } }));
      },
      signOut: () => {
        serverSignOut();
        patch(() => ({ session: null }));
      },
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
      removeVendorPhoto: (vendorId, mediaId) =>
        patch((s) => {
          const prev = s.vendorEdits[vendorId] ?? {};
          const uploads = (prev.uploads ?? []).filter((u) => u.id !== mediaId);
          const removed = [...new Set([...(prev.removed ?? []), mediaId])];
          return { vendorEdits: { ...s.vendorEdits, [vendorId]: { ...prev, uploads, removed } } };
        }),
      reviewVendorUpload: (vendorId, uploadId, approve) =>
        patch((s) => {
          const prev = s.vendorEdits[vendorId] ?? {};
          const uploads = approve
            ? (prev.uploads ?? []).map((u) => (u.id === uploadId ? { ...u, status: 'approved' as const } : u))
            : (prev.uploads ?? []).filter((u) => u.id !== uploadId);
          return { vendorEdits: { ...s.vendorEdits, [vendorId]: { ...prev, uploads } } };
        }),
      reviewCouplePhoto: (photoId, approve) =>
        patch((s) => ({
          couplePhotos: approve ? s.couplePhotos.map((p) => (p.id === photoId ? { ...p, status: 'approved' } : p)) : s.couplePhotos.filter((p) => p.id !== photoId),
        })),
      addGuest: (h) => patch((s) => ({ guests: [{ ...h, id: `g-${Date.now()}`, sent: false, rsvp: 'pending' }, ...s.guests] })),
      sendInvites: (ids) => patch((s) => ({ guests: s.guests.map((g) => (ids.includes(g.id) ? { ...g, sent: true } : g)) })),
      setRsvp: (id, rsvp) => patch((s) => ({ guests: s.guests.map((g) => (g.id === id ? { ...g, rsvp } : g)) })),
      sendMessage: (vendorId, from, raw, coupleKey = 'me') => {
        // Contact details are hidden until the couple and vendor have a booking confirmed in the app.
        const { text, flagged } = hasBooking(vendorId, coupleKey) ? { text: raw.trim(), flagged: false } : maskContacts(raw.trim());
        const msg: ChatMessage = { id: `m-${Date.now()}`, from, text, at: new Date().toISOString(), flagged };
        const key = threadKey(vendorId, coupleKey);
        patch((s) => ({ chats: { ...s.chats, [key]: [...(s.chats[key] ?? []), msg] }, threads: ensureThread(s, vendorId, coupleKey) }));
        return { flagged };
      },
      requestQuote: (vendorId, request) =>
        patch((s) => {
          const key = threadKey(vendorId);
          const text = request?.message?.trim() || 'طلبنا عرض سعر لفرحنا. نتطلع لعرضكم.';
          const threads = ensureThread(s, vendorId, 'me');
          return {
            quoteRequests: s.quoteRequests.includes(vendorId) ? s.quoteRequests : [...s.quoteRequests, vendorId],
            threads: request ? { ...threads, [key]: { ...threads[key], request } } : threads,
            chats: { ...s.chats, [key]: [...(s.chats[key] ?? []), { id: `q-${Date.now()}`, from: 'couple', text: maskContacts(text).text, at: new Date().toISOString() }] },
          };
        }),
      myChats: Object.fromEntries(
        Object.entries(state.chats)
          .filter(([k]) => k.endsWith('|me'))
          .map(([k, v]) => [k.slice(0, -3), v]),
      ),
      vendorThreads: (vendorId) =>
        Object.entries(state.threads)
          .filter(([, info]) => info.vendorId === vendorId)
          .map(([key, info]) => {
            const msgs = state.chats[key] ?? [];
            const bookings = state.bookingList.filter((b) => b.vendorId === vendorId && (b.coupleKey ?? 'me') === info.coupleKey);
            const status: LeadStatus = bookings.some((b) => b.status === 'confirmed' || b.status === 'completed')
              ? 'booked'
              : bookings.some((b) => b.status === 'offered')
                ? 'offered'
                : msgs.some((m) => m.from === 'vendor')
                  ? 'replied'
                  : 'new';
            return { key, info, last: msgs[msgs.length - 1], status };
          })
          .sort((a, b) => (b.last?.at ?? b.info.startedAt).localeCompare(a.last?.at ?? a.info.startedAt)),
      getVendor,
      reviewsFor,
      ratingFor,
    }),
    [state, ready, patch, getVendor, reviewsFor, ratingFor, hasBooking, allVendors, baseVendors],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside AppStoreProvider');
  return s;
}
