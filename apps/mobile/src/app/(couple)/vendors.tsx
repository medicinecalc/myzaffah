import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { PageTitle, Screen, T } from '../../components/ui';
import { CATEGORIES } from '../../data/categories';
import { ar } from '../../lib/format';
import { backIcon, t } from '../../lib/i18n';
import { useStore } from '../../state/AppStore';
import { colors, radius } from '../../theme';

/** Vendors hub: the couple's own vendors first, then every category. */
export default function Vendors() {
  const { favorites, quoteRequests, myChats, reviews, bookingList } = useStore();
  const mine = new Set([...favorites, ...quoteRequests]).size;
  const threads = Object.keys(myChats).length;
  const myReviews = reviews.filter((r) => r.id.startsWith('u-')).length;
  const chevron = backIcon() === 'arrow-forward' ? 'chevron-back' : 'chevron-forward';

  const tools: { icon: React.ComponentProps<typeof Ionicons>['name']; title: string; sub: string; href: Href }[] = [
    { icon: 'storefront-outline', title: t('مدير مقدمي الخدمات'), sub: t('{n} محفوظون أو تواصلتم معهم', { n: ar(mine) }), href: '/manager' },
    { icon: 'chatbubble-outline', title: t('صندوق الرسائل'), sub: t('{n} محادثات', { n: ar(threads) }), href: '/inbox' },
    { icon: 'calendar-outline', title: t('حجوزاتي'), sub: t('{n} حجوزات', { n: ar(bookingList.length) }), href: '/bookings' },
    { icon: 'star-outline', title: t('تقييماتي'), sub: t('{n} تقييمات كتبتموها', { n: ar(myReviews) }), href: '/my-reviews' },
  ];

  return (
    <Screen>
      <PageTitle title={t('مقدمو الخدمات')} />
      <View style={{ gap: 10 }}>
        <T variant="heading">{t('مقدمو خدماتكم')}</T>
        <View style={styles.box}>
          {tools.map((x, i) => (
            <Pressable key={x.title} onPress={() => router.push(x.href)} style={[styles.tool, i > 0 && styles.divider]} accessibilityRole="button">
              <View style={styles.icon}>
                <Ionicons name={x.icon} size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <T variant="label" weight="semibold" style={{ fontSize: 15 }}>
                  {x.title}
                </T>
                <T variant="caption" color={colors.textMuted}>
                  {x.sub}
                </T>
              </View>
              <Ionicons name={chevron} size={18} color={colors.textMuted} />
            </Pressable>
          ))}
        </View>
      </View>

      <View style={{ gap: 10 }}>
        <T variant="heading">{t('كل الأقسام')}</T>
        <View style={styles.grid}>
          {CATEGORIES.map((c) => (
            <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} style={styles.cat} accessibilityRole="button">
              <Ionicons name={c.icon} size={18} color={colors.gold} />
              <T variant="label" style={{ flex: 1, fontSize: 13.5, lineHeight: 19 }} numberOfLines={2}>
                {t(c.name)}
              </T>
            </Pressable>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border },
  tool: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  icon: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cat: {
    width: '48.5%',
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
});

