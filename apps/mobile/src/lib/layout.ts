import { Platform, useWindowDimensions, type ViewStyle } from 'react-native';

/** Widest the desktop website's content gets, in px. */
export const SITE_MAX = 1240;
/** Width of the single column used by phone-style screens on a big screen. */
export const COLUMN_MAX = 760;

/** True on the website when the window is wide enough for the desktop layout. */
export function useWide(): boolean {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= 1000;
}

/** Centres a phone-style screen in a readable column on the desktop website. */
export const column: ViewStyle = { width: '100%', maxWidth: COLUMN_MAX, alignSelf: 'center' };
