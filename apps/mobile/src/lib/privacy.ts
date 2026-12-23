import { maskContacts, useStore } from '../state/AppStore';

/**
 * What a person may see of other people's contact details.
 * Signed-out visitors can browse everything, but never see a way to reach a vendor or another person:
 * phone numbers, emails, WhatsApp, websites and social handles are hidden wherever people wrote them,
 * and reviewers show only an initial. Signed-in couples see a vendor's contact details once a booking
 * with that vendor is confirmed in the app, as in the chat.
 */
export function usePrivacy() {
  const { session, hasBooking } = useStore();
  const signedIn = !!session;
  const unlocked = (vendorId?: string) => {
    if (!session) return false;
    if (session.kind === 'admin') return true;
    if (session.kind === 'vendor') return !vendorId || session.vendorId === vendorId;
    return vendorId ? hasBooking(vendorId) : true;
  };
  return {
    signedIn,
    /** Text written by a vendor or about one (description, packages, policy, reviews). */
    vendorText: (s: string | undefined, vendorId: string) => (s && !unlocked(vendorId) ? maskContacts(s).text : (s ?? '')),
    /** Text written for everyone, like articles: only hidden from signed-out visitors. */
    publicText: (s: string) => (signedIn ? s : maskContacts(s).text),
    /** A person's name: visitors see only the first letter. */
    personName: (name: string) => (signedIn ? name : `${name.trim().charAt(0)}.`),
  };
}
