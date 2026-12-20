import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip, Empty, Header, Row, T } from '../../components/ui';
import { SiteFooter, Wrap } from '../../components/web/Site';
import { LEGAL } from '../../data/legal';
import { getLang, t } from '../../lib/i18n';
import { useWide } from '../../lib/layout';
import { colors, fonts } from '../../theme';

/** Terms, privacy and the vendor agreement. Drafts until a lawyer has reviewed them. */
export default function Legal() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const wide = useWide();
  const lang = getLang();
  const d = LEGAL.find((x) => x.id === doc);
  if (!d) return <Empty icon="document-outline" title={t('الصفحة غير موجودة')} />;

  const body = (
    <View style={{ gap: 18, maxWidth: 760, width: '100%', alignSelf: 'center' }}>
      <Row style={{ flexWrap: 'wrap' }}>
        {LEGAL.map((x) => (
          <Chip key={x.id} label={x.title[lang]} selected={x.id === d.id} onPress={() => router.replace(`/legal/${x.id}`)} />
        ))}
      </Row>
      <T style={{ fontFamily: fonts.display, fontSize: wide ? 38 : 28, lineHeight: wide ? 54 : 40 }}>{d.title[lang]}</T>
      <Row gap={8} style={{ backgroundColor: colors.goldSoft, padding: 12, borderRadius: 12, alignItems: 'flex-start' }}>
        <Ionicons name="information-circle-outline" size={18} color={colors.goldText} />
        <T variant="caption" color={colors.body} style={{ flex: 1, fontSize: 13, lineHeight: 21 }}>
          {t('مسودة أولى بانتظار مراجعة محامٍ في كل دولة قبل الإطلاق.')}
        </T>
      </Row>
      {d.sections.map((s, i) => (
        <View key={i} style={{ gap: 6 }}>
          <T variant="heading" style={{ fontSize: 19 }}>
            {s.h[lang]}
          </T>
          <T color={colors.body} style={{ fontSize: 15.5, lineHeight: 29 }}>
            {s.p[lang]}
          </T>
        </View>
      ))}
    </View>
  );

  if (wide) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
        <Wrap style={{ paddingTop: 36, paddingBottom: 72 }}>{body}</Wrap>
        <View style={{ flex: 1 }} />
        <SiteFooter />
      </ScrollView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Header title="" onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>{body}</ScrollView>
    </SafeAreaView>
  );
}
