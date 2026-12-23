import { router } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdminGate } from '../../components/AdminGate';
import { Pearl } from '../../components/Pearl';
import { Button, Card, Header, Row, T } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { cityById } from '../../data/regions';
import { type Vendor } from '../../data/vendors';
import { ar, formatRating } from '../../lib/format';
import { HONOR_MIN_RATING, HONOR_MIN_REVIEWS, honorYear, isEligible } from '../../lib/honors';
import { t } from '../../lib/i18n';
import { column, useWide } from '../../lib/layout';
import { useStore } from '../../state/AppStore';
import { colors } from '../../theme';

/**
 * Admin: grant or withdraw al-Dana for this year.
 * Vendors with strong reviews are listed as nominees; nothing is granted automatically.
 * The real version sits behind an admin sign-in on the back end.
 */
export default function HonorsAdminPage() {
  return (
    <AdminGate>
      <HonorsAdmin />
    </AdminGate>
  );
}

function HonorsAdmin() {
  const wide = useWide();
  const { ratingFor, honorsFor, grantHonor, revokeHonor, allVendors: VENDORS } = useStore();
  const year = honorYear();
  const byRating = (a: Vendor, b: Vendor) => ratingFor(b.id).rating - ratingFor(a.id).rating || ratingFor(b.id).count - ratingFor(a.id).count;
  const honored = VENDORS.filter((v) => honorsFor(v.id).includes(year)).sort(byRating);
  const nominees = VENDORS.filter((v) => !honorsFor(v.id).includes(year) && isEligible(ratingFor(v.id))).sort(byRating);

  const row = (v: Vendor, action: React.ReactNode) => {
    const { rating, count } = ratingFor(v.id);
    const past = honorsFor(v.id).filter((y) => y !== year);
    return (
      <Row key={v.id} gap={12} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border }}>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="label" weight="semibold">
            {v.name}
          </T>
          <T variant="caption" color={colors.textMuted}>
            {t(categoryById(v.categoryId)?.name ?? '')}
            {t('، ')}
            {t(cityById(v.cityId)?.name ?? '')}
            {' · ★ '}
            {formatRating(rating)}
            {' '}
            {t('({0} تقييم)', { 0: ar(count) })}
            {past.length ? ` · ${t('سابقًا: {0}', { 0: past.map((y) => ar(y)).join(t('، ')) })}` : ''}
          </T>
        </View>
        {action}
      </Row>
    );
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top']}>
      <Header title={t('إدارة الدانة')} subtitle={t('للمشرفين فقط')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/admin'))} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
        <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <Pearl size={44} />
          <T color={colors.body} style={{ flex: 1, fontSize: 14, lineHeight: 23 }}>
            {t('الدانة تكريم سنوي يمنحه المشرف بنفسه. يظهر هنا كمرشح كل مقدم خدمة تقييمه {0} فأكثر من {1} تقييمًا على الأقل، ولا يُمنح أحد تلقائيًا.', {
              0: ar(HONOR_MIN_RATING.toFixed(1)),
              1: ar(HONOR_MIN_REVIEWS),
            })}
          </T>
        </Card>

        <Card style={{ gap: 4 }}>
          <T variant="heading">{t('الحاصلون على الدانة {0} ({1})', { 0: ar(year), 1: ar(honored.length) })}</T>
          {honored.length === 0 ? (
            <T variant="caption" color={colors.textMuted}>
              {t('لم تُمنح الدانة لأحد هذه السنة بعد.')}
            </T>
          ) : null}
          {honored.map((v) => row(v, <Button title={t('سحب')} kind="ghost" small onPress={() => revokeHonor(v.id, year)} />))}
        </Card>

        <Card style={{ gap: 4 }}>
          <T variant="heading">{t('المرشحون ({0})', { 0: ar(nominees.length) })}</T>
          {nominees.map((v) => row(v, <Button title={t('منح الدانة')} small onPress={() => grantHonor(v.id, year)} />))}
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}
