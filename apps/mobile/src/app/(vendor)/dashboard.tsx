import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { LeadCard } from '../../components/LeadCard';
import { Ring, StarPattern } from '../../components/Pattern';
import { Button, Card, Photo, Row, Screen, SectionHeader, T } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { ar, formatRating } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { FREE_DAYS, YEAR_DAYS, vendorPricing } from '../../lib/pricing';
import { Pearl } from '../../components/Pearl';
import { HONOR_MIN_RATING, HONOR_MIN_REVIEWS, honorYear, isEligible } from '../../lib/honors';
import { colors, fonts, radius } from '../../theme';

export default function VendorDashboard() {
  const { session, getVendor, ratingFor, honorsFor, vendorThreads, bookingList } = useStore();
  if (session?.kind !== 'vendor') return null;
  const vendor = getVendor(session.vendorId)!;
  const cat = categoryById(vendor.categoryId);
  const plan = vendorPricing(vendor.joined);
  const { rating, count } = ratingFor(vendor.id);
  const year = honorYear();
  const honored = honorsFor(vendor.id).includes(year);
  const threads = vendorThreads(vendor.id);
  const fresh = threads.filter((l) => l.status === 'new');
  const confirmed = bookingList.filter((b) => b.vendorId === vendor.id && (b.status === 'confirmed' || b.status === 'completed')).length;
  const offered = bookingList.filter((b) => b.vendorId === vendor.id && b.status === 'offered').length;
  // What a new vendor still has to add before couples can book them with confidence.
  const todo = [
    { done: vendor.packages.length > 0, label: t('أضيفوا باقة واحدة على الأقل بسعرها'), to: '/storefront' },
    { done: !!vendor.policy.trim(), label: t('اكتبوا سياسة الإلغاء والاسترجاع'), to: '/storefront' },
    { done: vendor.media.filter((m) => m.uri).length >= 5 || !vendor.id.startsWith('v-'), label: t('ارفعوا ٥ صور على الأقل من أعمالكم'), to: '/storefront' },
    { done: vendor.about.trim().length > vendor.short.trim().length, label: t('اكتبوا نبذة كاملة عنكم'), to: '/storefront' },
  ];
  const left = todo.filter((x) => !x.done);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <StarPattern id="vdash" />
        <Row gap={12}>
          <View style={styles.logo}>
            <Photo seed={vendor.media[0]?.seed} icon={cat?.icon} rounded={26} style={{ width: 52, height: 52 }} />
          </View>
          <View style={{ flex: 1 }}>
            <T variant="caption" color={colors.goldLight}>
              {t('لوحة مقدم الخدمة')}
            </T>
            <T variant="section" color="#FAF6EE" numberOfLines={1}>
              {vendor.name}
            </T>
            <Row gap={6}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.online }} />
              <T variant="caption" color={colors.onPrimaryMuted}>
                {t('صفحتكم ظاهرة للعرسان')}
              </T>
            </Row>
          </View>
        </Row>
      </View>

      <View style={{ paddingHorizontal: 20, marginTop: -44, gap: 22 }}>
        <Card raised style={{ flexDirection: 'row', alignItems: 'center', gap: 16, padding: 18 }}>
          <Ring
            value={plan.stage === 'free' ? plan.elapsed : plan.stage === 'intro' ? plan.elapsed - FREE_DAYS : 1}
            max={plan.stage === 'free' ? FREE_DAYS : plan.stage === 'intro' ? YEAR_DAYS - FREE_DAYS : 1}
            label={plan.stage === 'full' ? '✓' : ar(plan.daysLeft)}
            sub={plan.stage === 'full' ? t('السعر الكامل') : t('يومًا متبقية')}
          />
          <View style={{ flex: 1, gap: 4 }}>
            <T variant="heading">
              {plan.stage === 'free' ? t('الفترة المجانية') : plan.stage === 'intro' ? t('السعر التمهيدي') : t('الاشتراك الكامل')}
            </T>
            <T color={colors.textMuted} style={{ fontSize: 13.5, lineHeight: 22 }}>
              {plan.stage === 'free'
                ? t('باقي {0} يومًا من فترتكم المجانية (١٨٠ يومًا من قبول طلبكم). بعدها رسم شهري رمزي حتى نهاية سنتكم الأولى.', { 0: ar(plan.daysLeft) })
                : plan.stage === 'intro'
                  ? t('انتهت الأيام المجانية، وتدفعون الآن رسمًا شهريًا رمزيًا. بعد {0} يومًا تكتمل سنتكم الأولى ويبدأ السعر الكامل.', { 0: ar(plan.daysLeft) })
                  : t('اكتملت سنتكم الأولى، ويُطبَّق الآن السعر الشهري الكامل. لا عمولة على الحجوزات.')}
            </T>
          </View>
        </Card>

        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 }}>
          <Pearl size={40} />
          <View style={{ flex: 1, gap: 4 }}>
            <T variant="heading">{t('الدانة {0}', { 0: ar(year) })}</T>
            <T color={colors.textMuted} style={{ fontSize: 13.5, lineHeight: 22 }}>
              {honored
                ? t('مبروك! منحكم فريق myzaffah الدانة لهذه السنة، وتظهر على صفحتكم وفي نتائج البحث.')
                : isEligible({ rating, count })
                  ? t('تقييماتكم تؤهلكم للترشح. يراجع فريق myzaffah المرشحين ويمنح الدانة لعدد قليل منهم كل سنة.')
                  : t('يترشح للدانة من حصل على تقييم {0} فأكثر من {1} تقييمًا على الأقل، ثم يراجعه فريق myzaffah.', { 0: ar(HONOR_MIN_RATING.toFixed(1)), 1: ar(HONOR_MIN_REVIEWS) })}
            </T>
          </View>
        </Card>

        {left.length ? (
          <Card style={{ gap: 10 }}>
            <T variant="heading">{t('أكملوا صفحتكم')}</T>
            <T color={colors.textMuted} style={{ fontSize: 13.5, lineHeight: 22 }}>
              {t('الصفحات الكاملة تصلها طلبات أكثر. بقي {0} من {1}.', { 0: ar(left.length), 1: ar(todo.length) })}
            </T>
            {todo.map((x) => (
              <Row key={x.label} gap={10}>
                <Ionicons name={x.done ? 'checkmark-circle' : 'ellipse-outline'} size={20} color={x.done ? colors.success : colors.textMuted} />
                <T style={{ flex: 1, fontSize: 14 }} color={x.done ? colors.textMuted : colors.text}>
                  {x.label}
                </T>
              </Row>
            ))}
            <Button title={t('تعديل صفحتي')} icon="create-outline" small onPress={() => router.push('/storefront')} />
          </Card>
        ) : null}

        <View style={styles.grid}>
          <Stat icon="chatbubbles-outline" label={t('طلبات جديدة')} value={ar(fresh.length)} />
          <Stat icon="people-outline" label={t('كل المحادثات')} value={ar(threads.length)} />
          <Stat icon="calendar-outline" label={t('حجوزات مؤكدة')} value={ar(confirmed)} />
          <Stat icon="star-outline" label={t('التقييم ({0})', { 0: ar(count) })} value={count ? formatRating(rating) : t('جديد')} small={!count} />
        </View>
        {offered ? (
          <T color={colors.textMuted} style={{ fontSize: 13.5 }}>
            {t('{0} عروض حجز بانتظار رد العرسان.', { 0: ar(offered) })}
          </T>
        ) : null}

        <View style={{ gap: 12 }}>
          <SectionHeader title={t('طلبات جديدة')} action={t('عرض الكل')} onAction={() => router.push('/leads')} />
          {fresh.length ? (
            fresh.slice(0, 3).map((l) => <LeadCard key={l.key} vendorId={vendor.id} info={l.info} last={l.last} status={l.status} />)
          ) : (
            <T color={colors.textMuted}>{t('لا توجد طلبات جديدة الآن.')}</T>
          )}
        </View>

        <View style={styles.agreement}>
          <Row gap={8}>
            <Ionicons name="shield-checkmark" size={20} color={colors.rose} />
            <T variant="heading" color={colors.rose}>
              {t('تذكير بالاتفاقية')}
            </T>
          </Row>
          <T color={colors.roseText} style={{ fontSize: 13.5, lineHeight: 22 }}>
            {t('أتمّوا اتفاقاتكم مع العرسان عبر التطبيق. التواصل خارجه لتجنّب المنصة يؤدي إلى حذف الحساب وكل الصور والتقييمات نهائيًا. ولا تنشروا صور أشخاص، خاصة النساء، دون موافقتهم.')}
          </T>
        </View>

        <Button title={t('الحجوزات والبلاغات')} kind="outline" icon="calendar-outline" onPress={() => router.push('/bookings')} />
        <Button title={t('عرض صفحتي كما يراها العرسان')} kind="outline" icon="eye-outline" onPress={() => router.push(`/vendor/${vendor.id}`)} />
        <View style={{ height: 8 }} />
      </View>
    </Screen>
  );
}

function Stat({ icon, label, value, small }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: string; small?: boolean }) {
  return (
    <Card style={{ width: '47.8%', gap: 2 }}>
      <Ionicons name={icon} size={20} color={colors.gold} />
      <T style={{ fontFamily: fonts.display, fontSize: small ? 24 : 30, lineHeight: 42 }}>{value}</T>
      <T variant="caption" color={colors.textMuted}>
        {label}
      </T>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 64, overflow: 'hidden' },
  logo: { padding: 3, borderRadius: 30, borderWidth: 1.5, borderColor: colors.gold },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  agreement: { backgroundColor: colors.roseSoft, borderRadius: radius.lg, padding: 16, gap: 8, borderWidth: 1, borderColor: '#EBCFD5' },
});

