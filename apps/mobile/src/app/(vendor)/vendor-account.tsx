import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, PageTitle, Row, Screen, T, Tag } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { cityById } from '../../data/regions';
import { ar } from '../../lib/format';
import { FREE_BOOKINGS, useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';

const RADIUS_OPTIONS = [10, 25, 50, 100, 200];

export default function VendorAccount() {
  const { session, getVendor, bookings, updateVendorTravel, signOut } = useStore();
  const vendor = session?.kind === 'vendor' ? getVendor(session.vendorId) : undefined;
  const [km, setKm] = useState(vendor?.travelKm ?? 25);
  if (!vendor || session?.kind !== 'vendor') return null;
  const cat = categoryById(vendor.categoryId);
  const city = cityById(vendor.cityId);
  const used = bookings[vendor.id] ?? 0;

  return (
    <Screen>
      <PageTitle title="حسابي" subtitle={ar(session.contact)} />

      <Card style={{ gap: 12 }}>
        <T variant="heading">منطقة الخدمة</T>
        <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
          {cat?.mobile
            ? `يظهر اسمكم للعرسان في المدن التي تقع ضمن هذه المسافة من موقعكم في ${city?.name}.`
            : `موقعكم ثابت في ${city?.name}. يظهر للعرسان الذين يبحثون ضمن مسافة تشمله.`}
        </T>
        <View style={{ height: 120, borderRadius: 14, backgroundColor: '#E4EBE5', overflow: 'hidden', alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ position: 'absolute', width: 40 + km * 0.7, height: 40 + km * 0.7, borderRadius: 999, backgroundColor: 'rgba(180,135,58,0.18)', borderWidth: 1.5, borderColor: colors.gold }} />
          <Ionicons name="location" size={30} color={colors.rose} />
          <T variant="caption" color={colors.primary} style={{ position: 'absolute', bottom: 8, end: 12 }}>
            {city?.name}
          </T>
        </View>
        {cat?.mobile ? (
          <Row gap={8}>
            {RADIUS_OPTIONS.map((d) => (
              <Button
                key={d}
                title={`${ar(d)} كم`}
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
          <T variant="heading">الاشتراك</T>
          <Tag label={used < FREE_BOOKINGS ? 'الفترة المجانية' : 'اشتراك شهري'} tone="gold" />
        </Row>
        <T color={colors.body} style={{ fontSize: 14 }}>
          أول {ar(FREE_BOOKINGS)} حجزًا عبر التطبيق مجانًا. استخدمتم {ar(used)} حتى الآن، وبعدها يبدأ الاشتراك الشهري فقط.
        </T>
      </Card>

      <Card style={{ gap: 6, backgroundColor: colors.roseSoft, borderColor: '#EBCFD5' }}>
        <T variant="heading" color={colors.rose}>
          اتفاقية مقدمي الخدمات
        </T>
        <T variant="caption" color={colors.roseText} style={{ fontSize: 13 }}>
          • أخذ العرسان خارج التطبيق يعني حذف الحساب وكل البيانات والتقييمات، ومنع العودة.
        </T>
        <T variant="caption" color={colors.roseText} style={{ fontSize: 13 }}>
          • يُمنع نشر صور أشخاص، خاصة النساء، دون موافقتهم.
        </T>
        <T variant="caption" color={colors.roseText} style={{ fontSize: 13, fontFamily: fonts.medium }}>
          • يمكنكم الاعتراض على أي تقييم مخالف من صفحة التقييمات.
        </T>
      </Card>

      <Button
        title="تسجيل الخروج"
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
