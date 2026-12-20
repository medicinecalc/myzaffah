// myzaffah visual identity (approved mockups, Dec 2026):
// deep green and gold, Arabic 8-point star pattern, arch-shaped photo frames.
// sam's follow-up asked for a more royal Middle Eastern feel: royal blue and crimson
// accents and Moroccan zellige tiles sit beside the green and gold.
export const colors = {
  bg: '#FAF6EE',
  surface: '#FFFFFF',
  surfaceAlt: '#F7F2E8',
  border: '#EEE6D8',
  borderStrong: '#E8DFCF',

  primary: '#0F3B30', // deep green
  primaryMid: '#2A5A4C',
  primarySoft: '#EEF2EF',
  onPrimaryMuted: '#C9DAD2',

  gold: '#B4873A',
  goldText: '#8A6527',
  goldLight: '#E7C98A',
  goldSoft: '#F6EEDD',
  goldTrack: '#F1E8D8',

  royal: '#1D3F8A', // royal blue
  royalDeep: '#132B61',
  royalSoft: '#E6ECF8',
  crimson: '#A3242E', // Middle Eastern red
  crimsonSoft: '#F7E3E4',

  rose: '#8E3B4A',
  roseSoft: '#F5E6E9',
  roseText: '#4A2A31',

  text: '#231F1C',
  body: '#4A433D',
  textMuted: '#6B625A',

  success: '#2E7D4F',
  online: '#6FCF97',
  danger: '#B4382F',
};

/** Soft photo-placeholder tints, used until real vendor photos arrive. */
export const tints: [string, string][] = [
  ['#F0DCE0', '#7A3A47'],
  ['#EFE3CF', '#6B5530'],
  ['#DCE6E0', '#42605A'],
  ['#DED9EA', '#4C4470'],
  ['#E9DCCB', '#6B5530'],
  ['#E2E0DA', '#4E4A43'],
];

export const fonts = {
  regular: 'IBMPlexSansArabic_400Regular',
  medium: 'IBMPlexSansArabic_500Medium',
  semibold: 'IBMPlexSansArabic_600SemiBold',
  bold: 'IBMPlexSansArabic_700Bold',
  display: 'Amiri_700Bold',
  displayRegular: 'Amiri_400Regular',
  calligraphy: 'ArefRuqaa_700Bold',
};

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 28 };
export const radius = { sm: 10, md: 14, lg: 16, xl: 20, xxl: 22, pill: 999 };

export const shadow = {
  shadowColor: '#231F1C',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
};
