export type Side = 'bride' | 'groom';
export type Rsvp = 'pending' | 'yes' | 'no';

/** Families invite by household; one invitation covers everyone in it. */
export type Household = {
  id: string;
  name: string;
  side: Side;
  inviter: string;
  phone: string;
  count: number;
  section: 'men' | 'women' | 'all';
  sent: boolean;
  rsvp: Rsvp;
};

export const SAMPLE_GUESTS: Household[] = [
  { id: 'g1', name: 'عائلة أبو خالد', side: 'groom', inviter: 'أبو العريس', phone: '0501111111', count: 6, section: 'all', sent: true, rsvp: 'yes' },
  { id: 'g2', name: 'بيت الجد عبدالرحمن', side: 'groom', inviter: 'أم العريس', phone: '0502222222', count: 9, section: 'all', sent: true, rsvp: 'pending' },
  { id: 'g3', name: 'خالة العروس هيا', side: 'bride', inviter: 'أم العروس', phone: '0503333333', count: 4, section: 'all', sent: true, rsvp: 'yes' },
  { id: 'g4', name: 'صديقات العروس', side: 'bride', inviter: 'العروس', phone: '0504444444', count: 12, section: 'all', sent: false, rsvp: 'pending' },
  { id: 'g5', name: 'عائلة الشمري', side: 'bride', inviter: 'أبو العروس', phone: '0505555555', count: 5, section: 'all', sent: true, rsvp: 'no' },
  { id: 'g6', name: 'زملاء العريس', side: 'groom', inviter: 'العريس', phone: '0506666666', count: 8, section: 'all', sent: false, rsvp: 'pending' },
];
