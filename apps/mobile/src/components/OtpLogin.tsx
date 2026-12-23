import { t } from '../lib/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { toWesternDigits } from '../lib/format';
import { backendEnabled, sendEmailCode, verifyEmailCode } from '../lib/auth';
import { colors, space } from '../theme';
import { Button, Chip, Field, Row, T } from './ui';

/**
 * Sign-in with a one-time code sent by SMS/WhatsApp (phone) or email.
 * Used by both the couple login and the separate vendor login.
 * The code is not checked yet: the API will send and verify it.
 */
export function OtpLogin({ onVerified, cta }: { onVerified: (contact: string) => void; cta: string }) {
  // With the server connected, codes go by email; text-message codes need an SMS provider first.
  const [method, setMethod] = useState<'phone' | 'email'>(backendEnabled ? 'email' : 'phone');
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [contact, setContact] = useState('');
  const [step, setStep] = useState<'enter' | 'code'>('enter');
  const [code, setCode] = useState('');
  const [sending, setSending] = useState(false);

  const valid = method === 'phone' ? toWesternDigits(contact).replace(/\D/g, '').length >= 8 : /\S+@\S+\.\S+/.test(contact);

  const send = async () => {
    setSending(true);
    setError(null);
    if (backendEnabled) {
      const err = await sendEmailCode(contact);
      setSending(false);
      if (err) {
        setError(/rate|seconds/i.test(err) ? t('انتظروا دقيقة ثم اطلبوا رمزًا جديدًا.') : t('تعذر إرسال الرمز. تأكدوا من البريد وحاولوا مرة أخرى.'));
        return;
      }
      setCode('');
      setStep('code');
      return;
    }
    setTimeout(() => {
      setSending(false);
      setStep('code');
    }, 500);
  };

  const verify = async () => {
    if (!backendEnabled) return onVerified(contact);
    setChecking(true);
    setError(null);
    const err = await verifyEmailCode(contact, code);
    setChecking(false);
    if (err) {
      setError(t('الرمز غير صحيح أو انتهت صلاحيته.'));
      setCode('');
      return;
    }
    onVerified(contact.trim().toLowerCase());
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
          hint={backendEnabled ? undefined : t('نسخة تجريبية: أي ٦ أرقام تعمل')}
          maxLength={6}
        />
        {error ? <T color={colors.crimson}>{error}</T> : null}
        <Button title={cta} onPress={verify} disabled={code.length !== 6} loading={checking} />
        {backendEnabled ? <Button title={t('إعادة إرسال الرمز')} kind="ghost" small onPress={send} disabled={sending} /> : null}
        <Button title={t('تغيير الرقم أو البريد')} kind="ghost" onPress={() => setStep('enter')} />
      </View>
    );
  }

  return (
    <View style={{ gap: space.lg }}>
      {backendEnabled ? (
        <T variant="caption" color={colors.textMuted}>
          {t('نرسل رمز الدخول إلى بريدكم. الدخول برقم الجوال قريبًا.')}
        </T>
      ) : (
        <Row>
          <Chip label={t('رقم الجوال')} icon="call" selected={method === 'phone'} onPress={() => setMethod('phone')} />
          <Chip label={t('البريد الإلكتروني')} icon="mail" selected={method === 'email'} onPress={() => setMethod('email')} />
        </Row>
      )}
      {method === 'phone' ? (
        <Field label={t('رقم الجوال')} value={contact} onChangeText={setContact} keyboardType="phone-pad" placeholder={t('٠٥٠٠٠٠٠٠٠٠')} textContentType="telephoneNumber" />
      ) : (
        <Field label={t('البريد الإلكتروني')} value={contact} onChangeText={setContact} keyboardType="email-address" autoCapitalize="none" placeholder="name@example.com" />
      )}
      {error ? <T color={colors.crimson}>{error}</T> : null}
      <Button title={t('إرسال رمز التحقق')} onPress={send} disabled={!valid} loading={sending} />
    </View>
  );
}
