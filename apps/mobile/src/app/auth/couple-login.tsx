import { router } from 'expo-router';
import { AuthShell } from '../../components/AuthShell';
import { OtpLogin } from '../../components/OtpLogin';
import { Button } from '../../components/ui';
import { useStore } from '../../state/AppStore';

export default function CoupleLogin() {
  const { signInCouple, wedding } = useStore();
  return (
    <AuthShell eyebrow="للعرسان وعائلاتهم" title="أهلًا بكم" body="سجّلوا برقم الجوال أو البريد الإلكتروني، بدون كلمة مرور.">
      <OtpLogin
        cta="دخول"
        onVerified={(contact) => {
          signInCouple('', contact);
          router.replace(wedding ? '/home' : '/auth/onboarding');
        }}
      />
      <Button title="أنا مقدم خدمة؟ الدخول من هنا" kind="ghost" onPress={() => router.replace('/auth/vendor-login')} />
    </AuthShell>
  );
}
