import { colors, fonts } from '../theme';

/** Shared bottom tab bar look for the couple and vendor apps. */
export const tabBarOptions = (active: string) => ({
  headerShown: false,
  tabBarActiveTintColor: active,
  tabBarInactiveTintColor: colors.textMuted,
  tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11.5, lineHeight: 16 },
  tabBarItemStyle: { paddingTop: 6 },
  tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.borderStrong, minHeight: 64 },
});
