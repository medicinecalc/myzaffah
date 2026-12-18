import type { ComponentProps } from 'react';
import type { Ionicons } from '@expo/vector-icons';
import { EN, FR } from './translations';

export type Lang = 'ar' | 'en' | 'fr';

export const LANGUAGES: { id: Lang; label: string }[] = [
  { id: 'ar', label: 'العربية' },
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
];

let current: Lang = 'ar';

/** Called by the store whenever the chosen language changes. The app remounts after it. */
export function setLang(l: Lang) {
  current = l;
}
export const getLang = () => current;
export const isRTL = () => current === 'ar';

/**
 * Translates an Arabic UI string. Arabic is the source language, so the Arabic text is the key.
 * Placeholders like {n} are filled from vars.
 */
export function t(s: string, vars?: Record<string, string | number | undefined>): string {
  let out = current === 'ar' ? s : ((current === 'en' ? EN : FR)[s] ?? s);
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.split(`{${k}}`).join(String(v ?? ''));
  return out;
}

type IconName = ComponentProps<typeof Ionicons>['name'];
/** The back arrow points right in Arabic and left in English and French. */
export const backIcon = (): IconName => (isRTL() ? 'arrow-forward' : 'arrow-back');
export const writingDirection = () => (isRTL() ? 'rtl' : 'ltr') as 'rtl' | 'ltr';
