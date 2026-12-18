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
          أرسلنا رمز تحقق إلى {contact}. {method === 'phone' ? 'تصلك الرسالة عبر واتساب أو رسالة نصية.' : 'تفقد بريدك الإلكتروني.'}
        </T>
        <Field
          label="رمز التحقق"
          value={code}
          onChangeText={(t) => setCode(toWesternDigits(t).replace(/\D/g, '').slice(0, 6))}
          keyboardType="number-pad"
          placeholder="٦ أرقام"
          hint="نسخة تجريبية: أي ٦ أرقام تعمل"
          maxLength={6}
        />
        <Button title={cta} onPress={() => onVerified(contact)} disabled={code.length !== 6} />
        <Button title="تغيير الرقم أو البريد" kind="ghost" onPress={() => setStep('enter')} />
      </View>
    );
  }

  return (
    <View style={{ gap: space.lg }}>
      <Row>
        <Chip label="رقم الجوال" icon="call" selected={method === 'phone'} onPress={() => setMethod('phone')} />
        <Chip label="البريد الإلكتروني" icon="mail" selected={method === 'email'} onPress={() => setMethod('email')} />
      </Row>
      {method === 'phone' ? (
        <Field label="رقم الجوال" value={contact} onChangeText={setContact} keyboardType="phone-pad" placeholder="٠٥٠٠٠٠٠٠٠٠" textContentType="telephoneNumber" />
      ) : (
        <Field label="البريد الإلكتروني" value={contact} onChangeText={setContact} keyboardType="email-address" autoCapitalize="none" placeholder="name@example.com" />
      )}
      <Button title="إرسال رمز التحقق" onPress={send} disabled={!valid} loading={sending} />
    </View>
  );
}
