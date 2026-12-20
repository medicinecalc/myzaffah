import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PrefsBar } from '../components/PrefsBar';
import { VendorCard } from '../components/VendorCard';
import { Button, RoundButton, Row, T } from '../components/ui';
import { SiteFooter, Wrap } from '../components/web/Site';
import { ARTICLES } from '../data/articles';
import { CATEGORIES } from '../data/categories';
import { currencyOfCity } from '../data/regions';
import { VENDORS } from '../data/vendors';
import { backIcon, getLang, t } from '../lib/i18n';
import { useWide } from '../lib/layout';
import { useStore } from '../state/AppStore';
import { colors, radius } from '../theme';

/**
 * Anyone can look around without an account: every category, vendor, price and article.
 * An account is needed only to chat, save, plan or book.
 */
export default function Browse() {
  const wide = useWide();
  const store = useStore();
  const city = store.city;
  const top = VENDORS.filter((v) => v.cityId === city.id)
    .sort((a, b) => store.ratingFor(b.id).rating - store.ratingFor(a.id).rating)
    .slice(0, wide ? 6 : 4);
  const lang = getLang();

  const body = (
    <View style={{ gap: 28 }}>
      <View style={[styles.hero, wide && { padding: 36 }]}>
        <T variant="display" color="#FAF6EE" style={{ fontSize: wide ? 40 : 30, lineHeight: wide ? 56 : 44 }}>
          {t('تصفحوا دون حساب')}
        </T>
        <T color="#D8E4DE" style={{ fontSize: 15, lineHeight: 26, maxWidth: 620 }}>
          {t('شاهدوا كل مقدمي الخدمات وأسعارهم وتقييماتهم والمقالات بحرية. تحتاجون حسابًا فقط عندما تريدون المحادثة أو الحفظ أو التخطيط أو الحجز.')}
        </T>
        <Row gap={10} style={{ flexWrap: 'wrap', marginTop: 6 }}>
          <Button title={t('أنشئوا حسابًا مجانيًا')} kind="gold" onPress={() => router.push('/auth/couple-login')} />
          {wide ? null : <PrefsBar dark />}
        </Row>
      </View>

      <View style={{ gap: 12 }}>
        <T variant="title">{t('كل الأقسام')}</T>
        <View style={styles.grid}>
          {CATEGORIES.map((c) => (
            <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} style={[styles.cat, { width: wide ? '23.8%' : '48.5%' }]} accessibilityRole="link">
              <Ionicons name={c.icon} size={20} color={colors.gold} />
              <T variant="label" style={{ flex: 1, fontSize: 14, lineHeight: 20 }} numberOfLines={2}>
                {t(c.name)}
              </T>
            </Pressable>
          ))}
        </View>
      </View>

      {top.length ? (
        <View style={{ gap: 12 }}>
          <T variant="title">{t('الأعلى تقييمًا في {0}', { 0: t(city.name) })}</T>
          <View style={[styles.cards, wide && { flexDirection: 'row', flexWrap: 'wrap' }]}>
            {top.map((v) => (
              <View key={v.id} style={wide ? { width: '31.8%' } : undefined}>
                <VendorCard vendor={v} currency={currencyOfCity(v.cityId)} />
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View style={{ gap: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="title">{t('مقالات ونصائح')}</T>
          <Pressable onPress={() => router.push('/articles')} accessibilityRole="link">
            <T variant="label" color={colors.primary}>
              {t('كل المقالات')}
            </T>
          </Pressable>
        </Row>
        <View style={[{ gap: 12 }, wide && { flexDirection: 'row' }]}>
          {ARTICLES.slice(0, 3).map((a) => (
            <Pressable key={a.id} onPress={() => router.push(`/articles/${a.id}`)} style={[styles.article, wide && { flex: 1 }]} accessibilityRole="link">
              <T variant="caption" color={colors.goldText}>
                {t(a.kind === 'tradition' ? 'عادات وتقاليد' : a.kind === 'dana' ? 'الدانة' : 'دليل')}
              </T>
              <T variant="heading" style={{ fontSize: 17 }}>
                {a.title[lang]}
              </T>
              <T color={colors.textMuted} style={{ fontSize: 13.5, lineHeight: 22 }} numberOfLines={3}>
                {a.summary[lang]}
              </T>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );

  if (wide) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
        <Wrap style={{ paddingTop: 32, paddingBottom: 64 }}>{body}</Wrap>
        <View style={{ flex: 1 }} />
        <SiteFooter />
      </ScrollView>
    );
  }
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Row style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <RoundButton icon={backIcon()} label={t('رجوع')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      </Row>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 60 }}>{body}</ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  hero: { backgroundColor: colors.royalDeep, borderRadius: radius.xxl, padding: 22, gap: 10, overflow: 'hidden' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cat: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cards: { gap: 16 },
  article: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 6 },
});
