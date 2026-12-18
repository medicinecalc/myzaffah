import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Review } from '../data/vendors';
import { ar } from '../lib/format';
import { colors, space } from '../theme';
import { Badge, Card, Row, Stars, T } from './ui';

export function ReviewItem({ review, footer }: { review: Review; footer?: ReactNode }) {
  const [y, m, d] = review.date.split('-');
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <T variant="label">{review.author}</T>
        <T variant="caption" color={colors.textMuted}>
          {ar(`${Number(d)}/${Number(m)}/${y}`)}
        </T>
      </Row>
      <Row gap={space.sm} style={{ flexWrap: 'wrap' }}>
        <Stars value={review.rating} />
        {review.verifiedBooking ? <Badge label="حجز مؤكد" icon="checkmark-circle" /> : null}
        {review.dispute === 'under_review' ? <Badge label="قيد المراجعة" icon="time" tone="gold" /> : null}
      </Row>
      <T>{review.body}</T>
      {review.vendorReply ? (
        <View style={{ backgroundColor: colors.surfaceAlt, borderRadius: 10, padding: space.md, gap: 2 }}>
          <T variant="caption" color={colors.primary}>
            رد مقدم الخدمة
          </T>
          <T variant="caption">{review.vendorReply}</T>
        </View>
      ) : null}
      {footer}
    </Card>
  );
}
