import { t } from '../lib/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { toWesternDigits } from '../lib/format';
import { colors, space } from '../theme';
import { Button, Chip, Field, Row, T } from './ui';

/**
 * Sign-in with a one-time code sent by SMS/WhatsApp (phone) or email.
 * Used by both the couple login and the separate vendor login.
 * The code is not checked yet: the API will send and verify it.
 */
export function OtpLogin({ onVerified, cta }: { onVerified: (contact: string) => void; cta: string }) {
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [contact, setContact] = useState('');
  const [step, setStep] = useState<'enter' | 'code'>('enter');
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);

  const valid = method === 'phone' ? toWesternDigits(contact).replace(/\D/g, '').length >= 8 : /\S+@\S+\.\S+/.test(contact);

  const send = () => {
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setStep('code');
    }, 500);
  };

  if (step === 'code') {
    return (
      <View style={{ gap: space.lg }}>
        <T color={colors.textMuted}>
          {t('أرسلنا رمز تحقق إلى {0}.', { 0: contact })} {method === 'phone' ? t('تصلكم الرسالة عبر واتساب أو رسالة نصية.') : t('تفقدوا بريدكم الإلكتروني.')}
        </T>
        <Field
          label={t('رمز التحقق')}
          value={code}
          onChangeText={(t) => setCode(toWesternDigits(t).replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          placeholder={t('٦ أرقام')}
          hint={t('نسخة تجريبية: أي ٦ أرقام تعمل')}
          maxLength={6}
        />
        <Button title={cta} onPress={() => onVerified(contact)} disabled={code.length !== 6} />
        <Button title={t('تغيير الرقم أو البريد')} kind="ghost" onPress={() => setStep('enter')} />
      </View>
    );
  }

  return (
    <View style={{ gap: space.lg }}>
      <Row>
        <Chip label={t('رقم الجوال')} icon="call" selected={method === 'phone'} onPress={() => setMethod('phone')} />
        <Chip label={t('البريد الإلكتروني')} icon="mail" selected={method === 'email'} onPress={() => setMethod('email')} />
      </Row>
      {method === 'phone' ? (
        <Field label={t('رقم الجوال')} value={contact} onChangeText={setContact} keyboardType="phone-pad" placeholder={t('٠٥٠٠٠٠٠٠٠٠')} textContentType="telephoneNumber" />
      ) : (
        <Field label={t('البريد الإلكتروني')} value={contact} onChangeText={setContact} keyboardType="email-address" autoCapitalize="none" placeholder="name@example.com" />
      )}
      <Button title={t('إرسال رمز التحقق')} onPress={send} disabled={!valid} loading={sending} />
    </View>
  );
}
