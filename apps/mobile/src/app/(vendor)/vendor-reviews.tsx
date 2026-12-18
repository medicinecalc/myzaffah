import { t } from '../../lib/i18n';
import { useState } from 'react';
import { View } from 'react-native';
import { ReviewItem } from '../../components/ReviewItem';
import { Button, Card, Chip, Field, PageTitle, Row, Screen, Stars, T } from '../../components/ui';
import { ar, formatRating } from '../../lib/format';
import { useStore, type DisputeReason } from '../../state/AppStore';
import { colors, space } from '../../theme';

const REASONS: { id: DisputeReason; label: string }[] = [
  { id: 'not_customer', label: 'المقيّم لم يتعامل معنا' },
  { id: 'insulting', label: 'يحتوي على إساءة' },
  { id: 'wrong_vendor', label: 'عن مقدم خدمة آخر' },
  { id: 'false_claims', label: 'معلومات غير صحيحة' },
];

export default function VendorReviews() {
  const { session, reviewsFor, ratingFor, disputeReview, replyToReview } = useStore();
  const [open, setOpen] = useState<{ id: string; mode: 'reply' | 'dispute' } | null>(null);
  const [text, setText] = useState('');
  const [reason, setReason] = useState<DisputeReason | null>(null);
  if (session?.kind !== 'vendor') return null;
  const reviews = reviewsFor(session.vendorId);
  const { rating, count } = ratingFor(session.vendorId);

  const close = () => {
    setOpen(null);
    setText('');
    setReason(null);
  };

  return (
    <Screen>
      <PageTitle title={t('التقييمات')} />
      <Card raised style={{ alignItems: 'center' }}>
        <T variant="hero">{formatRating(rating)}</T>
        <Stars value={rating} size={20} />
        <T variant="caption" color={colors.textMuted}>
          {t('من {0} تقييم', { 0: ar(count) })}
        </T>
      </Card>
      <T variant="caption" color={colors.textMuted}>
        {t('يمكنكم الرد علنًا على أي تقييم، أو الاعتراض على تقييم مخالف. يبقى التقييم ظاهرًا بعلامة «قيد المراجعة» حتى يقرر فريقنا، ولا نحذف تقييمًا سلبيًا صادقًا.')}
      </T>
      {reviews.map((r) => (
        <ReviewItem
          key={r.id}
          review={r}
          footer={
            open?.id === r.id ? (
              <View style={{ gap: space.sm }}>
                {open.mode === 'dispute' ? (
                  <Row style={{ flexWrap: 'wrap' }}>
                    {REASONS.map((x) => (
                      <Chip key={x.id} label={t(x.label)} selected={reason === x.id} onPress={() => setReason(x.id)} />
                    ))}
                  </Row>
                ) : null}
                <Field label={open.mode === 'reply' ? t('ردّكم العلني') : t('اشرحوا سبب الاعتراض وأرفقوا ما يثبته')} value={text} onChangeText={setText} multiline />
                <Row>
                  <Button
                    title={open.mode === 'reply' ? t('نشر الرد') : t('إرسال الاعتراض')}
                    disabled={!text.trim() || (open.mode === 'dispute' && !reason)}
                    onPress={() => {
                      if (open.mode === 'reply') replyToReview(r.id, text.trim());
                      else if (reason) disputeReview(r.id, reason, text.trim());
                      close();
                    }}
                    style={{ flex: 1 }}
                  />
                  <Button title={t('إلغاء')} kind="ghost" onPress={close} />
                </Row>
              </View>
            ) : (
              <Row>
                {!r.vendorReply ? <Button title={t('رد')} kind="outline" small icon="chatbubble" onPress={() => setOpen({ id: r.id, mode: 'reply' })} style={{ flex: 1 }} /> : null}
                {r.dispute === 'none' ? (
                  <Button title={t('اعتراض')} kind="danger" small icon="flag-outline" onPress={() => setOpen({ id: r.id, mode: 'dispute' })} style={{ flex: 1 }} />
                ) : null}
              </Row>
            )
          }
        />
      ))}
    </Screen>
  );
}
