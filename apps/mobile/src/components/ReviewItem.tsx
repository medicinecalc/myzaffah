import { t } from '../lib/i18n';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import type { Review } from '../data/vendors';
import { formatGregorian } from '../lib/format';
import { colors, fonts, space } from '../theme';
import { Card, Row, Stars, T, Tag } from './ui';
import { EliteBadge } from './EliteBadge';
import { eliteSinceFor } from '../lib/badges';

export function ReviewItem({ review, footer }: { review: Review; footer?: ReactNode }) {
  const initial = review.author.trim().charAt(0);
  const elite = eliteSinceFor(review);
  return (
    <Card style={{ gap: 10 }}>
      <Row gap={10}>
        <View style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
          <T style={{ fontFamily: fonts.display, fontSize: 18, lineHeight: 26 }} color={colors.goldText}>
            {initial}
          </T>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            <T variant="label" weight="semibold">
              {review.author}
            </T>
            {elite ? <EliteBadge since={elite} /> : null}
          </Row>
          <T variant="caption" color={colors.textMuted}>
            {formatGregorian(new Date(review.date))}
          </T>
        </View>
        <Stars value={review.rating} size={13} />
      </Row>
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {review.verifiedBooking ? <Tag label={t('حجز مؤكد')} icon="checkmark-circle" /> : null}
        {review.dispute === 'under_review' ? <Tag label={t('قيد المراجعة')} icon="time-outline" tone="gold" /> : null}
      </Row>
      <T color={colors.body} style={{ fontSize: 14.5, lineHeight: 24 }}>
        {review.body}
      </T>
      {review.vendorReply ? (
        <View style={{ backgroundColor: colors.surfaceAlt, borderRadius: 12, padding: space.md, gap: 2, borderStartWidth: 3, borderStartColor: colors.gold }}>
          <T variant="caption" color={colors.goldText} weight="semibold">
            {t('رد مقدم الخدمة')}
          </T>
          <T variant="caption" color={colors.body} style={{ fontSize: 13.5, lineHeight: 22 }}>
            {review.vendorReply}
          </T>
        </View>
      ) : null}
      {footer}
    </Card>
  );
}
