import { router } from 'expo-router';
import { View } from 'react-native';
import { OtpLogin } from '../../components/OtpLogin';
import { Badge, Button, Card, Header, Screen, T } from '../../components/ui';
import { useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

/** Separate login for vendors. Vendor accounts never share a login with couples. */
export default function VendorLogin() {
  const { signInVendor } = useStore();
  return (
    <Screen>
      <Header title="" onBack={() => router.back()} />
      <View style={{ gap: space.xs }}>
        <Badge label="بوابة مقدمي الخدمات" icon="storefront" />
        <T variant="title">دخول مقدمي الخدمات</T>
        <T color={colors.textMuted}>هذا الدخول خاص بحسابات مقدمي الخدمات، ومنفصل عن حسابات العرسان.</T>
      </View>
      <OtpLogin
        cta="دخول إلى لوحة التحكم"
        onVerified={(contact) => {
          // Demo: signs in as the sample florist. The API will look up the vendor account.
          signInVendor('flor-1', contact);
          router.replace('/dashboard');
        }}
      />
      <Card style={{ backgroundColor: colors.goldSoft, borderColor: colors.goldSoft }}>
        <T variant="heading">ليس لديك حساب؟</T>
        <T color={colors.textMuted}>قدّم طلب انضمام، وبعد مراجعة السجل التجاري وصور أعمالك تظهر صفحتك للعرسان. أول ٢٠ حجزًا عبر التطبيق مجانًا.</T>
        <Button title="تقديم طلب انضمام" kind="secondary" icon="document-text" onPress={() => router.push('/auth/vendor-apply')} />
      </Card>
      <Button title="أخطط لفرحي؟ دخول العرسان" kind="ghost" onPress={() => router.replace('/auth/couple-login')} />
    </Screen>
  );
}
