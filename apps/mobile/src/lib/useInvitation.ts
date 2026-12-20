import type { Invitation } from '../data/planning';
import { cityById } from '../data/regions';
import { useStore } from '../state/AppStore';
import { formatGregorian } from './format';
import { t } from './i18n';

/** The couple's saved invitation, or a sensible first draft from their wedding details. */
export function useInvitation(): { inv: Invitation; date: string; saved: boolean } {
  const { invitation, wedding, session } = useStore();
  const city = cityById(wedding?.cityId ?? '');
  const date = wedding?.date ? formatGregorian(new Date(wedding.date)) : t('التاريخ لاحقًا');
  if (invitation) return { inv: invitation, date, saved: true };
  return {
    inv: {
      style: 'royal',
      names: session?.kind === 'couple' && session.name ? session.name : 'سارة وفهد',
      hosts: 'عائلتا العروسين',
      venue: city ? `في ${city.name}` : '',
      message: 'وبحضوركم يكتمل فرحنا',
      photoUri: null,
    },
    date,
    saved: false,
  };
}
