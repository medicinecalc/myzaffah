import { router } from 'expo-router';
import { AuthShell } from '../../components/AuthShell';
import { OtpLogin } from '../../components/OtpLogin';
import { Button, Card, T } from '../../components/ui';
import { useStore } from '../../state/AppStore';
import { colors } from '../../theme';

/** Separate login for vendors. Vendor accounts never share a login with couples. */
export default function VendorLogin() {
  const { signInVendor } = useStore();
  return (
    <AuthShell eyebrow="بوابة مقدمي الخدمات" title="دخول مقدمي الخدمات" body="دخول خاص بحسابات مقدمي الخدمات، ومنفصل عن حسابات العرسان.">
      <OtpLogin
        cta="دخول إلى لوحة التحكم"
        onVerified={(contact) => {
          // Demo: signs in as the sample florist. The API will look up the vendor account.
          signInVendor('flor-1', contact);
          router.replace('/dashboard');
        }}
      />
      <Card style={{ backgroundColor: colors.goldSoft, borderColor: colors.goldSoft }}>
        <T variant="heading">ليس لديكم حساب؟</T>
        <T color={colors.body} style={{ fontSize: 14 }}>
          قدّموا طلب انضمام، وبعد مراجعة السجل التجاري وصور أعمالكم تظهر صفحتكم للعرسان. أول ٢٠ حجزًا عبر التطبيق مجانًا.
        </T>
        <Button title="تقديم طلب انضمام" kind="outline" icon="document-text-outline" onPress={() => router.push('/auth/vendor-apply')} />
      </Card>
      <Button title="أخطط لفرحي؟ دخول العرسان" kind="ghost" onPress={() => router.replace('/auth/couple-login')} />
    </AuthShell>
  );
}
