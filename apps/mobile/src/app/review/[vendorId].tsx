import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Field, Header, Screen, Stars, T } from '../../components/ui';
import { ar } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

const LABELS = ['', 'سيئ', 'مقبول', 'جيد', 'جيد جدًا', 'ممتاز'];

/** One rating per couple per vendor; submitting again replaces it. */
export default function WriteReview() {
  const { vendorId } = useLocalSearchParams<{ vendorId: string }>();
  const { getVendor, addReview, myReviewFor, session } = useStore();
  const vendor = getVendor(vendorId);
  const existing = myReviewFor(vendorId);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [body, setBody] = useState(existing?.body ?? '');

  if (!vendor || session?.kind !== 'couple') return null;

  const submit = () => {
    addReview({ vendorId, author: session.name || 'عروس', rating, body: body.trim(), verifiedBooking: false });
    router.back();
  };

  return (
    <Screen>
      <Header title={`تقييم ${vendor.name}`} onBack={() => router.back()} />
      <View style={{ alignItems: 'center', gap: space.sm }}>
        <Stars value={rating} size={36} onChange={setRating} />
        <T variant="label" color={colors.textMuted}>
          {rating ? `${ar(rating)} من ٥ · ${LABELS[rating]}` : 'اختاروا عدد النجوم'}
        </T>
      </View>
      <Field
        label="اكتبوا تجربتكم (اختياري)"
        value={body}
        onChangeText={setBody}
        multiline
        maxLength={1000}
        placeholder="كيف كان التعامل والالتزام بالموعد وجودة العمل؟"
      />
      <T variant="caption" color={colors.textMuted}>
        يظهر تقييمكم باسمكم الأول. التقييمات من العرسان الذين حجزوا عبر التطبيق تحمل علامة «حجز مؤكد». يمكن لمقدم الخدمة الرد على تقييمكم أو الاعتراض عليه إذا خالف قواعد التقييم.
      </T>
      <Button title="نشر التقييم" kind="gold" onPress={submit} disabled={rating === 0} />
    </Screen>
  );
}
