import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { bookingDate } from '../../components/BookingCard';
import { Pearl } from '../../components/Pearl';
import { Button, Empty, Header, T } from '../../components/ui';
import { SiteFooter, Wrap } from '../../components/web/Site';
import { KIND_LABEL } from '../../data/articles';
import { regionById } from '../../data/regions';
import { useArticles } from '../../lib/allArticles';
import { getLang, t } from '../../lib/i18n';
import { useWide } from '../../lib/layout';
import { useStore } from '../../state/AppStore';
import { usePrivacy } from '../../lib/privacy';
import { colors, fonts } from '../../theme';

export default function ArticlePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const wide = useWide();
  const { session } = useStore();
  const privacy = usePrivacy();
  const a = useArticles().find((x) => x.id === id);
  const lang = getLang();
  if (!a) return <Empty icon="newspaper-outline" title={t('المقال غير موجود')} />;

  const body = (
    <View style={{ gap: 16, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <T variant="caption" color={colors.goldText} style={{ fontFamily: fonts.semibold, fontSize: 13 }}>
        {t(KIND_LABEL[a.kind])}
        {a.region ? ` · ${t(regionById(a.region).name)}` : ''}
      </T>
      {a.kind === 'dana' ? <Pearl size={48} /> : null}
      <T style={{ fontFamily: fonts.display, fontSize: wide ? 40 : 28, lineHeight: wide ? 58 : 42 }}>{a.title[lang]}</T>
      <T variant="caption" color={colors.textMuted} style={{ fontSize: 13.5 }}>
        {a.authorRole === 'journalist' ? `${a.author} · ${t('صحفي ضيف')}` : t('فريق myzaffah')} · {bookingDate(a.date)}
      </T>
      <T color={colors.body} style={{ fontSize: 18, lineHeight: 32, fontFamily: fonts.medium }}>
        {a.summary[lang]}
      </T>
      <View style={{ height: 1, backgroundColor: colors.gold, width: 80 }} />
      {a.body.map((p, i) => (
        <T key={i} color={colors.text} style={{ fontSize: 16.5, lineHeight: 31 }}>
          {privacy.publicText(p[lang])}
        </T>
      ))}
      {session ? null : (
        <View style={{ backgroundColor: colors.royalSoft, borderRadius: 18, padding: 18, gap: 10, marginTop: 12 }}>
          <T variant="heading">{t('ابدأوا التخطيط مجانًا')}</T>
          <T color={colors.body}>{t('قائمة مهام وضيوف وبطاقات دعوة، ومقدمو خدمات موثّقون في مدينتكم.')}</T>
          <Button title={t('أنشئوا حسابًا مجانيًا')} kind="gold" onPress={() => router.push('/auth/couple-login')} style={{ alignSelf: 'flex-start' }} />
        </View>
      )}
    </View>
  );

  if (wide) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
        <Wrap style={{ paddingTop: 40, paddingBottom: 72 }}>{body}</Wrap>
        <View style={{ flex: 1 }} />
        <SiteFooter />
      </ScrollView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Header title="" onBack={() => (router.canGoBack() ? router.back() : router.replace('/articles'))} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>{body}</ScrollView>
    </SafeAreaView>
  );
}
