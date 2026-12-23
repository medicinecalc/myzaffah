import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { PrefsBar } from '../../components/PrefsBar';
import { Button, Card, PageTitle, Row, Screen, T, Tag } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { cityById } from '../../data/regions';
import { ar, formatGregorian } from '../../lib/format';
import { vendorPricing } from '../../lib/pricing';
import { useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';

const RADIUS_OPTIONS = [10, 25, 50, 100, 200];

export default function VendorAccount() {
  const { session, getVendor, bookings, updateVendorTravel, signOut } = useStore();
  const vendor = session?.kind === 'vendor' ? getVendor(session.vendorId) : undefined;
  const [km, setKm] = useState(vendor?.travelKm ?? 25);
  if (!vendor || session?.kind !== 'vendor') return null;
  const cat = categoryById(vendor.categoryId);
  const city = cityById(vendor.cityId);
  const plan = vendorPricing(vendor.joined);

  return (
    <Screen>
      <PageTitle title={t('حسابي')} subtitle={ar(session.contact)} />
      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('اللغة والعملة')}</T>
        <PrefsBar />
      </Card>

      <Card style={{ gap: 12 }}>
        <T variant="heading">{t('منطقة الخدمة')}</T>
        <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
          {cat?.mobile
            ? t('يظهر اسمكم للعرسان في المدن التي تقع ضمن هذه المسافة من موقعكم في {0}.', { 0: t(city?.name ?? '') })
            : t('موقعكم ثابت في {0}. يظهر للعرسان الذين يبحثون ضمن مسافة تشمله.', { 0: t(city?.name ?? '') })}
        </T>
        <View style={{ height: 120, borderRadius: 14, backgroundColor: '#E4EBE5', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: 40 + km * 0.7, height: 40 + km * 0.7, borderRadius: 999, backgroundColor: 'rgba(180,135,58,0.18)', borderWidth: 1.5, borderColor: colors.gold }} />
          <Ionicons name="location" size={30} color={colors.rose} />
          <T variant="caption" color={colors.primary} style={{ position: 'absolute', bottom: 8, end: 12 }}>
            {t(city?.name ?? '')}
          </T>
        </View>
        {cat?.mobile ? (
          <Row gap={8}>
            {RADIUS_OPTIONS.map((d) => (
              <Button
                key={d}
                title={t('{0} كم', { 0: ar(d) })}
                small
                kind={km === d ? 'primary' : 'outline'}
                style={{ flex: 1, paddingHorizontal: 4 }}
                onPress={() => {
                  setKm(d);
                  updateVendorTravel(vendor.id, d);
                }}
              />
            ))}
          </Row>
        ) : null}
      </Card>

      <Card style={{ gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="heading">{t('الاشتراك')}</T>
          <Tag label={plan.stage === 'free' ? t('الفترة المجانية') : plan.stage === 'intro' ? t('السعر التمهيدي') : t('الاشتراك الكامل')} tone="gold" />
        </Row>
        {[
          { stage: 'free', title: t('مجانًا لمدة ١٨٠ يومًا'), hint: t('حتى {0}', { 0: formatGregorian(plan.freeEnds) }) },
          { stage: 'intro', title: t('رسم شهري رمزي حتى نهاية السنة الأولى'), hint: t('حتى {0}', { 0: formatGregorian(plan.introEnds) }) },
          { stage: 'full', title: t('السعر الشهري الكامل'), hint: t('من السنة الثانية') },
        ].map((s) => {
          const on = s.stage === plan.stage;
          return (
            <Row key={s.stage} gap={10}>
              <Ionicons name={on ? 'radio-button-on' : 'ellipse-outline'} size={18} color={on ? colors.primary : colors.textMuted} />
              <T style={{ flex: 1, fontSize: 14, fontFamily: on ? fonts.semibold : fonts.regular }} color={on ? colors.text : colors.textMuted}>
                {s.title}
              </T>
              <T variant="caption" color={colors.textMuted}>
                {s.hint}
              </T>
            </Row>
          );
        })}
        <T variant="caption" color={colors.textMuted}>
          {t('تبدأ المدة من يوم قبول طلبكم. لا عمولة على الحجوزات، ونعلن المبالغ قبل تطبيقها بثلاثين يومًا على الأقل.')}
        </T>
      </Card>

      <Card style={{ gap: 6, backgroundColor: colors.roseSoft, borderColor: '#EBCFD5' }}>
        <T variant="heading" color={colors.rose}>
          {t('اتفاقية مقدمي الخدمات')}
        </T>
        <T variant="caption" color={colors.roseText} style={{ fontSize: 13 }}>
          {t('• أخذ العرسان خارج التطبيق يعني حذف الحساب وكل البيانات والتقييمات، ومنع العودة.')}
        </T>
        <T variant="caption" color={colors.roseText} style={{ fontSize: 13 }}>
          {t('• يُمنع نشر صور أشخاص، خاصة النساء، دون موافقتهم.')}
        </T>
        <T variant="caption" color={colors.roseText} style={{ fontSize: 13, fontFamily: fonts.medium }}>
          {t('• يمكنكم الاعتراض على أي تقييم مخالف من صفحة التقييمات.')}
        </T>
      </Card>

      <Button
        title={t('تسجيل الخروج')}
        kind="danger"
        icon="log-out-outline"
        onPress={() => {
          signOut();
          router.replace('/');
        }}
      />
    </Screen>
  );
}
