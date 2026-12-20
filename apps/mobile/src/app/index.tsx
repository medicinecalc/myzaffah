import { t } from '../lib/i18n';
import { Redirect, router } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StarPattern, ZelligeBand } from '../components/Pattern';
import { LogoMark } from '../components/Logo';
import { PrefsBar } from '../components/PrefsBar';
import { ArchFrame, Button, T } from '../components/ui';
import { useStore } from '../state/AppStore';
import { DesktopHome } from '../components/web/DesktopHome';
import { useWide } from '../lib/layout';
import { colors, fonts } from '../theme';

/** Welcome: couples and vendors each have their own, separate login. */
export default function Welcome() {
  const { session, wedding } = useStore();
  const wide = useWide();
  if (session?.kind === 'couple') return <Redirect href={wedding ? '/home' : '/auth/onboarding'} />;
  if (session?.kind === 'vendor') return <Redirect href="/dashboard" />;
  if (session?.kind === 'admin') return <Redirect href="/admin" />;
  // On a computer, visitors land on the full website home page.
  if (wide) return <DesktopHome />;

  return (
    <View style={{ flex: 1, backgroundColor: colors.primary }}>
      <StarPattern id="welcome" size={56} />
      <View style={{ position: 'absolute', bottom: 0, start: 0, end: 0 }}>
        <ZelligeBand id="welcome-zellige" height={12} />
      </View>
      <SafeAreaView style={{ flex: 1, paddingHorizontal: 28, paddingTop: 14, paddingBottom: 20, alignItems: 'center' }}>
        <View style={{ alignSelf: 'stretch', flexDirection: 'row', marginBottom: 10 }}>
          <PrefsBar dark />
        </View>
        <LogoMark size={44} dark />
        <T variant="display" color="#FAF6EE" style={{ fontSize: 40, lineHeight: 50, letterSpacing: 1, writingDirection: 'ltr' }}>
          myzaffah
        </T>
        <View style={{ width: 64, height: 2, backgroundColor: colors.gold, marginTop: 6 }} />
        <View style={{ marginTop: 18 }}>
          <ArchFrame width={180} height={220} dark />
        </View>
        <T variant="calligraphy" color={colors.goldLight} center style={{ marginTop: 18 }}>
          {t('ليلة العمر تبدأ من هنا')}
        </T>
        <T center color="#D8E4DE" style={{ maxWidth: 300, lineHeight: 27 }}>
          {t('قاعات، مصورات، زفّات وزهور، مع قائمة مهام وضيوف وبطاقات دعوة في مكان واحد.')}
        </T>
        <View style={{ marginTop: 'auto', width: '100%', gap: 12, paddingTop: 20 }}>
          <Button title={t('أخطط لفرحي')} kind="gold" onPress={() => router.push('/auth/couple-login')} style={{ minHeight: 54 }} />
          <Button title={t('تصفحوا مقدمي الخدمات دون حساب')} kind="outlineLight" icon="search" onPress={() => router.push('/browse')} style={{ minHeight: 50 }} />
          <Button title={t('دخول مقدمي الخدمات')} kind="outlineLight" onPress={() => router.push('/auth/vendor-login')} style={{ minHeight: 54 }} />
          <T variant="caption" center color="#B9CCC4" style={{ fontFamily: fonts.regular }}>
            {t('لكل منهما دخول منفصل')}
          </T>
        </View>
      </SafeAreaView>
    </View>
  );
}
