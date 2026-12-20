import { t } from '../../lib/i18n';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Empty, Field, Header, Screen, Stars, T } from '../../components/ui';
import { ar } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

const LABELS = ['', 'سيئ', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'];

/** One rating per couple per vendor; submitting again replaces it. */
export default function WriteReview() {
  const { vendorId } = useLocalSearchParams<{ vendorId: string }>();
  const { getVendor, addReview, myReviewFor, session, hasBooking } = useStore();
  const vendor = getVendor(vendorId);
  const existing = myReviewFor(vendorId);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [body, setBody] = useState(existing?.body ?? '');

  if (!vendor || session?.kind !== 'couple') return null;
  // Only couples with a booking confirmed in the app may review (sam's rule).
  if (!hasBooking(vendor.id)) {
    return (
      <Screen>
        <Header title={t('تقييم {0}', { 0: vendor.name })} onBack={() => router.back()} />
        <Empty icon="lock-closed-outline" title={t('التقييم بعد الحجز')} body={t('يقيّم مقدمَ الخدمة فقط من أكّد حجزه معه عبر التطبيق، لتبقى التقييمات حقيقية.')} />
      </Screen>
    );
  }

  const submit = () => {
    addReview({ vendorId, author: session.name || t('عروس'), rating, body: body.trim() });
    router.back();
  };

  return (
    <Screen>
      <Header title={t('تقييم {0}', { 0: vendor.name })} onBack={() => router.back()} />
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Stars value={rating} size={36} onChange={setRating} />
        <T variant="label" color={colors.textMuted}>
          {rating ? t('{0} من ٥ · {1}', { 0: ar(rating), 1: t(LABELS[rating]) }) : t('اختاروا عدد النجوم')}
        </T>
      </View>
      <Field
        label={t('اكتبوا تجربتكم (اختياري)')}
        value={body}
        onChangeText={setBody}
        multiline
        maxLength={1000}
        placeholder={t('كيف كان التعامل والالتزام بالموعد وجودة العمل؟')}
      />
      <T variant="caption" color={colors.textMuted}>
        {t('يظهر تقييمكم باسمكم الأول مع علامة «حجز مؤكد». يمكن لمقدم الخدمة الرد على تقييمكم أو الاعتراض عليه إذا خالف قواعد التقييم.')}
      </T>
      <Button title={t('نشر التقييم')} kind="gold" onPress={submit} disabled={rating === 0} />
    </Screen>
  );
}
