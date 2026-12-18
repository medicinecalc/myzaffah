import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Badge, Button, Card, Progress, Row, Screen, T } from '../../components/ui';
import { ar, formatRating } from '../../lib/format';
import { FREE_BOOKINGS, useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

export default function VendorDashboard() {
  const { session, getVendor, bookings, ratingFor, signOut } = useStore();
  if (session?.kind !== 'vendor') return null;
  const vendor = getVendor(session.vendorId)!;
  const used = bookings[vendor.id] ?? 0;
  const left = Math.max(0, FREE_BOOKINGS - used);
  const { rating, count } = ratingFor(vendor.id);
  const warn = used >= 15;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <T variant="caption" color={colors.textMuted}>
            لوحة مقدم الخدمة
          </T>
          <T variant="title">{vendor.name}</T>
        </View>
        <Badge label="صفحة مفعّلة" icon="checkmark-circle" />
      </Row>

      <Card style={warn ? { borderColor: colors.gold, backgroundColor: colors.goldSoft } : undefined}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="heading">الحجوزات المجانية</T>
          <T variant="label" color={warn ? colors.warning : colors.primary}>
            {ar(used)} من {ar(FREE_BOOKINGS)}
          </T>
        </Row>
        <Progress value={used / FREE_BOOKINGS} color={warn ? colors.gold : colors.primary} />
        <T variant="caption" color={colors.textMuted}>
          {left > 0
            ? `باقي لكم ${ar(left)} حجوزات مجانية عبر التطبيق، بعدها يبدأ الاشتراك الشهري.`
            : 'انتهت الحجوزات المجانية. فعّلوا الاشتراك لتستمر صفحتكم في الظهور.'}
        </T>
      </Card>

      <Row gap={space.sm}>
        <Stat icon="eye" label="مشاهدات الصفحة" value={ar(1240)} />
        <Stat icon="chatbubbles" label="طلبات جديدة" value={ar(3)} />
      </Row>
      <Row gap={space.sm}>
        <Stat icon="star" label="التقييم" value={`${formatRating(rating)} (${ar(count)})`} />
        <Stat icon="time" label="متوسط وقت الرد" value="٢ ساعة" />
      </Row>

      <Card style={{ backgroundColor: colors.burgundySoft, borderColor: colors.burgundySoft }}>
        <Row gap={space.sm}>
          <Ionicons name="shield-checkmark" size={20} color={colors.burgundy} />
          <T variant="heading">تذكير بالاتفاقية</T>
        </Row>
        <T variant="caption">
          أتمّوا اتفاقاتكم مع العرسان عبر التطبيق. التواصل خارجه لتجنّب المنصة يؤدي إلى حذف الحساب نهائيًا. ولا تنشروا صور أشخاص دون موافقتهم.
        </T>
      </Card>

      <Button title="عرض صفحتي كما يراها العرسان" kind="secondary" icon="eye" onPress={() => router.push(`/vendor/${vendor.id}`)} />
      <Button
        title="تسجيل الخروج"
        kind="ghost"
        icon="log-out"
        onPress={() => {
          signOut();
          router.replace('/');
        }}
      />
    </Screen>
  );
}

function Stat({ icon, label, value }: { icon: 'eye' | 'chatbubbles' | 'star' | 'time'; label: string; value: string }) {
  return (
    <Card style={{ flex: 1, gap: 4 }}>
      <Ionicons name={icon} size={18} color={colors.gold} />
      <T variant="heading">{value}</T>
      <T variant="caption" color={colors.textMuted}>
        {label}
      </T>
    </Card>
  );
}
