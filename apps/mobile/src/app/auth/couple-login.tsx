import { t } from '../../lib/i18n';
import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AuthShell } from '../../components/AuthShell';
import { OtpLogin } from '../../components/OtpLogin';
import { Button, Field, T } from '../../components/ui';
import { toWesternDigits } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors } from '../../theme';

/**
 * Couples sign in with a one-time code to their phone or email. New accounts are then asked for
 * the other one too, so booking confirmations reach them by SMS or WhatsApp and by email.
 */
export default function CoupleLogin() {
  const { signInCouple, wedding } = useStore();
  const [verified, setVerified] = useState<string | null>(null);
  const [other, setOther] = useState('');
  const isEmail = (s: string) => /\S+@\S+\.\S+/.test(s);

  const finish = (first: string, second: string) => {
    const pair = isEmail(first) ? { email: first, phone: second || undefined } : { phone: toWesternDigits(first), email: second || undefined };
    signInCouple('', first, pair);
    router.replace(wedding ? '/home' : '/auth/onboarding');
  };

  if (verified && !wedding) {
    const wantEmail = !isEmail(verified);
    return (
      <AuthShell eyebrow={t('خطوة أخيرة')} title={wantEmail ? t('أضيفوا بريدكم الإلكتروني') : t('أضيفوا رقم جوالكم')} body={t('نرسل إليه تأكيدات الحجز وردود الضيوف. لن نشاركه مع أي مقدم خدمة قبل تأكيد الحجز.')}>
        <View style={{ gap: 16 }}>
          {wantEmail ? (
            <Field label={t('البريد الإلكتروني')} value={other} onChangeText={setOther} keyboardType="email-address" autoCapitalize="none" placeholder="name@example.com" />
          ) : (
            <Field label={t('رقم الجوال')} value={other} onChangeText={setOther} keyboardType="phone-pad" placeholder={t('٠٥٠٠٠٠٠٠٠٠')} />
          )}
          <T variant="caption" color={colors.textMuted}>
            {t('سنرسل رمز تحقق إليه لاحقًا لتأكيده.')}
          </T>
          <Button title={t('متابعة')} onPress={() => finish(verified, other.trim())} disabled={wantEmail ? !isEmail(other) : toWesternDigits(other).replace(/\D/g, '').length < 8} />
          <Button title={t('لاحقًا')} kind="ghost" onPress={() => finish(verified, '')} />
        </View>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow={t('للعرسان وعائلاتهم')} title={t('أهلًا بكم')} body={t('سجّلوا برقم الجوال أو البريد الإلكتروني، دون كلمة مرور.')}>
      <OtpLogin
        cta={t('دخول')}
        onVerified={(contact) => {
          if (wedding) finish(contact, '');
          else setVerified(contact);
        }}
      />
      <Button title={t('تصفحوا دون حساب')} kind="ghost" icon="search" onPress={() => router.push('/browse')} />
      <Button title={t('أنا مقدم خدمة؟ الدخول من هنا')} kind="ghost" onPress={() => router.replace('/auth/vendor-login')} />
    </AuthShell>
  );
}
