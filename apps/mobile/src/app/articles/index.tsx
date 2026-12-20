import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Pearl } from '../../components/Pearl';
import { StarPattern } from '../../components/Pattern';
import { Chip, Header, Row, T } from '../../components/ui';
import { SiteFooter, Wrap } from '../../components/web/Site';
import { KIND_LABEL, type Article } from '../../data/articles';
import { regionById } from '../../data/regions';
import { useArticles } from '../../lib/allArticles';
import { bookingDate } from '../../components/BookingCard';
import { getLang, t } from '../../lib/i18n';
import { useWide } from '../../lib/layout';
import { colors, fonts, radius } from '../../theme';

type Kind = 'all' | Article['kind'];

/** Articles by the myzaffah team and guest journalists. Open to everyone, no account needed. */
export default function Articles() {
  const wide = useWide();
  const all = useArticles();
  const [kind, setKind] = useState<Kind>('all');
  const lang = getLang();
  const list = all.filter((a) => kind === 'all' || a.kind === kind);

  const card = (a: Article, big?: boolean) => (
    <Pressable key={a.id} onPress={() => router.push(`/articles/${a.id}`)} style={[styles.card, wide && { width: big ? '100%' : '31.8%' }]} accessibilityRole="link">
      <View style={[styles.cover, a.kind === 'dana' ? { backgroundColor: colors.royalDeep } : a.kind === 'tradition' ? { backgroundColor: colors.crimson } : undefined, big && { height: 200 }]}>
        <StarPattern id={`art-${a.id}`} opacity={0.14} size={34} />
        {a.kind === 'dana' ? <Pearl size={44} /> : <Ionicons name={a.kind === 'tradition' ? 'sparkles-outline' : 'book-outline'} size={34} color={colors.goldLight} />}
      </View>
      <View style={{ padding: 16, gap: 6 }}>
        <Row gap={8} style={{ flexWrap: 'wrap' }}>
          <T variant="caption" color={colors.goldText} style={{ fontFamily: fonts.semibold }}>
            {t(KIND_LABEL[a.kind])}
            {a.region ? ` · ${t(regionById(a.region).name)}` : ''}
          </T>
          <T variant="caption" color={colors.textMuted}>
            {bookingDate(a.date)}
          </T>
        </Row>
        <T variant="heading" style={{ fontSize: big ? 22 : 17, lineHeight: big ? 34 : 27 }}>
          {a.title[lang]}
        </T>
        <T color={colors.textMuted} style={{ fontSize: 13.5, lineHeight: 22 }} numberOfLines={3}>
          {a.summary[lang]}
        </T>
        <T variant="caption" color={colors.textMuted}>
          {a.authorRole === 'journalist' ? `${a.author} · ${t('صحفي ضيف')}` : t('فريق myzaffah')}
        </T>
      </View>
    </Pressable>
  );

  const filters = (
    <Row style={{ flexWrap: 'wrap' }}>
      {(['all', 'guide', 'tradition', 'dana'] as Kind[]).map((k) => (
        <Chip key={k} label={k === 'all' ? t('الكل') : t(KIND_LABEL[k])} selected={kind === k} onPress={() => setKind(k)} />
      ))}
    </Row>
  );

  if (wide) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
        <Wrap style={{ paddingTop: 32, paddingBottom: 64, gap: 20 }}>
          <View style={{ gap: 4 }}>
            <T style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 56 }}>{t('المقالات')}</T>
            <T color={colors.textMuted} style={{ fontSize: 16 }}>
              {t('أدلة وعادات ونصائح يكتبها فريق myzaffah وصحفيون ضيوف.')}
            </T>
          </View>
          {filters}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 20 }}>{list.map((a, i) => card(a, i === 0 && kind === 'all'))}</View>
        </Wrap>
        <View style={{ flex: 1 }} />
        <SiteFooter />
      </ScrollView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Header title={t('المقالات')} subtitle={t('أدلة وعادات ونصائح')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 60 }}>
        {filters}
        {list.map((a) => card(a))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  cover: { height: 120, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
