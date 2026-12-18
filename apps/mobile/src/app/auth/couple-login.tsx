import { t } from '../../lib/i18n';
import { router } from 'expo-router';
import { AuthShell } from '../../components/AuthShell';
import { OtpLogin } from '../../components/OtpLogin';
import { Button } from '../../components/ui';
import { useStore } from '../../state/AppStore';

export default function CoupleLogin() {
  const { signInCouple, wedding } = useStore();
  return (
    <AuthShell eyebrow={t('للعرسان وعائلاتهم')} title={t('أهلًا بكم')} body={t('سجّلوا برقم الجوال أو البريد الإلكتروني، بدون كلمة مرور.')}>
      <OtpLogin
        cta={t('دخول')}
        onVerified={(contact) => {
          signInCouple('', contact);
          router.replace(wedding ? '/home' : '/auth/onboarding');
        }}
      />
      <Button title={t('أنا مقدم خدمة؟ الدخول من هنا')} kind="ghost" onPress={() => router.replace('/auth/vendor-login')} />
    </AuthShell>
  );
}
