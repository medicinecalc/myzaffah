import {
  IBMPlexSansArabic_400Regular,
  IBMPlexSansArabic_500Medium,
  IBMPlexSansArabic_600SemiBold,
  IBMPlexSansArabic_700Bold,
  useFonts,
} from '@expo-google-fonts/ibm-plex-sans-arabic';
import { Amiri_400Regular, Amiri_700Bold } from '@expo-google-fonts/amiri';
import { ArefRuqaa_700Bold } from '@expo-google-fonts/aref-ruqaa';
import { LocaleProvider, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, I18nManager, Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppStoreProvider, useStore } from '../state/AppStore';
import type { Lang } from '../lib/i18n';
import { colors } from '../theme';
import { useWide } from '../lib/layout';
import { SiteHeader } from '../components/web/Site';

/** Arabic is right-to-left; English and French are left-to-right. */
function applyDirection(lang: Lang) {
  const rtl = lang === 'ar';
  if (Platform.OS === 'web') {
    if (typeof document !== 'undefined') {
      document.documentElement.dir = rtl ? 'rtl' : 'ltr';
      document.documentElement.lang = lang;
    }
  } else if (I18nManager.isRTL !== rtl) {
    // On phones the direction change takes effect the next time the app opens.
    I18nManager.allowRTL(rtl);
    I18nManager.forceRTL(rtl);
  }
}

function Gate() {
  const { ready, language } = useStore();
  const wide = useWide();
  applyDirection(language);
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }
  // The key remounts every screen when the language changes, so all text and layout direction update.
  return (
    <LocaleProvider key={language} direction={language === 'ar' ? 'rtl' : 'ltr'}>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        {/* On a computer the website gets a fixed top menu instead of the phone's bottom tabs. */}
        {wide ? <SiteHeader /> : null}
        <View style={{ flex: 1 }}>
          <Stack screenOptions={{ headerShown: false, animation: wide ? 'none' : undefined, contentStyle: { backgroundColor: colors.bg } }}>
            <Stack.Screen name="review/[vendorId]" options={{ presentation: 'modal' }} />
          </Stack>
        </View>
      </View>
    </LocaleProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    IBMPlexSansArabic_400Regular,
    IBMPlexSansArabic_500Medium,
    IBMPlexSansArabic_600SemiBold,
    IBMPlexSansArabic_700Bold,
    Amiri_400Regular,
    Amiri_700Bold,
    ArefRuqaa_700Bold,
  });
  if (!fontsLoaded) return null;
  return (
    <SafeAreaProvider>
      <AppStoreProvider>
        <StatusBar style="dark" />
        <Gate />
      </AppStoreProvider>
    </SafeAreaProvider>
  );
}
