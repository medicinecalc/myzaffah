import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { RegionId } from '../data/regions';
import { BUDGET_TEMPLATE, type BudgetLine, type EventType } from '../data/planning';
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
  uploads?: (MediaItem & { showsPeople: boolean; consent: boolean; status: 'pending' | 'approved' })[];
};

export type DisputeReason = 'not_customer' | 'insulting' | 'wrong_vendor' | 'false_claims';

type State = {
  session: Session;
  region: RegionId;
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
};

const INITIAL: State = {
  session: null,
  region: 'SA',
  wedding: null,
  favorites: [],
  checklistDone: [],
  budget: BUDGET_TEMPLATE,
  reviews: SAMPLE_REVIEWS,
  couplePhotos: [],
  vendorEdits: {},
  bookings: { 'flor-1': 14 },
  application: 'none',
};

export const FREE_BOOKINGS = 20;

const STORAGE_KEY = 'myzaffah-state-v1';

type Store = State & {
  ready: boolean;
  signInCouple: (name: string, contact: string) => void;
  signInVendor: (vendorId: string, contact: string) => void;
  signOut: () => void;
  setRegion: (r: RegionId) => void;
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
  addVendorUpload: (vendorId: string, item: { uri: string; kind: 'photo' | 'video'; showsPeople: boolean; consent: boolean }) => void;
  submitApplication: () => void;
  getVendor: (id: string) => Vendor | undefined;
  reviewsFor: (vendorId: string) => Review[];
  ratingFor: (vendorId: string) => { rating: number; count: number };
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
      return { ...base, short: edits.short ?? base.short, media: [...approvedUploads, ...base.media] };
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

  const store = useMemo<Store>(
    () => ({
      ...state,
      ready,
      signInCouple: (name, contact) => patch(() => ({ session: { kind: 'couple', name, contact } })),
      signInVendor: (vendorId, contact) => patch(() => ({ session: { kind: 'vendor', vendorId, contact } })),
      signOut: () => patch(() => ({ session: null })),
      setRegion: (region) => patch(() => ({ region })),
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
      addVendorUpload: (vendorId, item) =>
        patch((s) => {
          const prev = s.vendorEdits[vendorId] ?? {};
          const upload = {
            id: `up-${Date.now()}`,
            kind: item.kind,
            uri: item.uri,
            tone: ['#1F4D3F', '#B8893B'] as [string, string],
            showsPeople: item.showsPeople,
            consent: item.consent,
            status: 'pending' as const,
          };
          return { vendorEdits: { ...s.vendorEdits, [vendorId]: { ...prev, uploads: [upload, ...(prev.uploads ?? [])] } } };
        }),
      submitApplication: () => patch(() => ({ application: 'submitted' })),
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
