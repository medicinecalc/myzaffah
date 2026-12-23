import { t } from '../../lib/i18n';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthShell } from '../../components/AuthShell';
import { OtpLogin } from '../../components/OtpLogin';
import { Button, Card, T } from '../../components/ui';
import { useStore } from '../../state/AppStore';
import { colors, radius } from '../../theme';

/** Separate login for vendors. Vendor accounts never share a login with couples. */
export default function VendorLogin() {
  const { signInVendor, findVendorAccount } = useStore();
  const store = useStore();
  const [notFound, setNotFound] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  return (
    <AuthShell eyebrow={t('بوابة مقدمي الخدمات')} title={t('دخول مقدمي الخدمات')} body={t('دخول خاص بحسابات مقدمي الخدمات، ومنفصل عن حسابات العرسان. استخدموا الجوال أو البريد الذي قدمتم به طلب الانضمام.')}>
      {notFound ? (
        <Card style={{ gap: 10, borderColor: colors.gold }}>
          <T variant="heading">{t('لا يوجد حساب مقدم خدمة بهذا الرقم أو البريد')}</T>
          <T color={colors.body} style={{ fontSize: 14, lineHeight: 22 }}>
            {t('لم نجد طلب انضمام أو صفحة مرتبطة بـ {0}. تأكدوا من الرقم أو البريد، أو قدّموا طلب انضمام.', { 0: notFound })}
          </T>
          <Button title={t('تقديم طلب انضمام')} icon="document-text-outline" onPress={() => router.push('/auth/vendor-apply')} />
          <Button
            title={t('المحاولة برقم أو بريد آخر')}
            kind="ghost"
            onPress={() => {
              setNotFound(null);
              setAttempt((x) => x + 1);
            }}
          />
        </Card>
      ) : (
        <OtpLogin
          key={attempt}
          cta={t('دخول إلى لوحة التحكم')}
          onVerified={(contact) => {
            const found = findVendorAccount(contact);
            if (found.vendorId) {
              signInVendor(found.vendorId, contact);
              router.replace('/dashboard');
            } else if (found.application) {
              // Still in review (or turned down): show where it stands.
              store.followApplication(found.application.id);
              router.replace('/auth/vendor-status');
            } else {
              setNotFound(contact);
            }
          }}
        />
      )}
      <View style={{ backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 12, gap: 4, borderWidth: 1, borderColor: colors.border }}>
        <T variant="label">{t('للتجربة')}</T>
        <T variant="caption" color={colors.textMuted} style={{ lineHeight: 20 }}>
          {t('ادخلوا بالبريد vendor@myzaffah.com وأي ٦ أرقام لفتح حساب مقدم خدمة تجريبي فيه طلبات ومحادثات.')}
        </T>
      </View>
      <Card style={{ backgroundColor: colors.goldSoft, borderColor: colors.goldSoft }}>
        <T variant="heading">{t('ليس لديكم حساب؟')}</T>
        <T color={colors.body} style={{ fontSize: 14 }}>
          {t('قدّموا طلب انضمام، وبعد مراجعة السجل التجاري وصور أعمالكم تظهر صفحتكم للعرسان. أول ١٨٠ يومًا مجانًا.')}
        </T>
        <Button title={t('تقديم طلب انضمام')} kind="outline" icon="document-text-outline" onPress={() => router.push('/auth/vendor-apply')} />
      </Card>
      <Button title={t('أخطط لفرحي؟ دخول العرسان')} kind="ghost" onPress={() => router.replace('/auth/couple-login')} />
    </AuthShell>
  );
}
