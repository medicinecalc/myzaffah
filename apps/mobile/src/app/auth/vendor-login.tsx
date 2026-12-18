import { t } from '../../lib/i18n';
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
    <AuthShell eyebrow={t('بوابة مقدمي الخدمات')} title={t('دخول مقدمي الخدمات')} body={t('دخول خاص بحسابات مقدمي الخدمات، ومنفصل عن حسابات العرسان.')}>
      <OtpLogin
        cta={t('دخول إلى لوحة التحكم')}
        onVerified={(contact) => {
          // Demo: signs in as the sample florist. The API will look up the vendor account.
          signInVendor('flor-1', contact);
          router.replace('/dashboard');
        }}
      />
      <Card style={{ backgroundColor: colors.goldSoft, borderColor: colors.goldSoft }}>
        <T variant="heading">{t('ليس لديكم حساب؟')}</T>
        <T color={colors.body} style={{ fontSize: 14 }}>
          {t('قدّموا طلب انضمام، وبعد مراجعة السجل التجاري وصور أعمالكم تظهر صفحتكم للعرسان. أول ٢٠ حجزًا عبر التطبيق مجانًا.')}
        </T>
        <Button title={t('تقديم طلب انضمام')} kind="outline" icon="document-text-outline" onPress={() => router.push('/auth/vendor-apply')} />
      </Card>
      <Button title={t('أخطط لفرحي؟ دخول العرسان')} kind="ghost" onPress={() => router.replace('/auth/couple-login')} />
    </AuthShell>
  );
}
