import { t } from '../lib/i18n';
import { router } from 'expo-router';
import { View } from 'react-native';
import type { LeadStatus, ThreadInfo } from '../data/leads';
import { ar } from '../lib/format';
import type { ChatMessage } from '../state/AppStore';
import { colors, fonts } from '../theme';
import { bookingDate } from './BookingCard';
import { Button, Card, Row, T, Tag } from './ui';

const STATUS: Record<LeadStatus, { label: string; tone: 'green' | 'gold' | 'grey' | 'royal' }> = {
  new: { label: 'جديد', tone: 'green' },
  replied: { label: 'تم الرد', tone: 'grey' },
  offered: { label: 'أُرسل عرض حجز', tone: 'gold' },
  booked: { label: 'تم الحجز', tone: 'royal' },
};

/** One couple's request or conversation, as the vendor sees it. */
export function LeadCard({ vendorId, info, last, status }: { vendorId: string; info: ThreadInfo; last?: ChatMessage; status: LeadStatus }) {
  const r = info.request;
  const open = () => router.push(`/chat/${vendorId}?c=${encodeURIComponent(info.coupleKey)}`);
  const detail = r
    ? [t(r.event), r.date ? bookingDate(r.date) : t('التاريخ لم يُحدد'), r.guests ? t('{0} ضيف', { 0: ar(r.guests) }) : null].filter(Boolean).join(' · ')
    : t('محادثة');
  return (
    <Card style={{ gap: 10 }}>
      <Row gap={10}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.roseSoft, alignItems: 'center', justifyContent: 'center' }}>
          <T style={{ fontFamily: fonts.display, fontSize: 18, lineHeight: 26 }} color={colors.rose}>
            {info.coupleName.charAt(0)}
          </T>
        </View>
        <View style={{ flex: 1 }}>
          <T variant="heading" style={{ fontSize: 16 }}>
            {info.coupleName}
          </T>
          <T variant="caption" color={colors.textMuted}>
            {detail}
          </T>
        </View>
        <Tag label={t(STATUS[status].label)} tone={STATUS[status].tone} />
      </Row>
      {last ? (
        <T color={colors.body} style={{ fontSize: 14, lineHeight: 23 }} numberOfLines={2}>
          {last.from === 'vendor' ? `${t('أنتم:')} ` : ''}
          {last.uri && !last.text ? t('صورة') : last.text}
        </T>
      ) : null}
      <Row>
        <Button
          title={status === 'new' ? t('الرد وإرسال عرض') : t('فتح المحادثة')}
          small
          kind={status === 'new' ? 'primary' : 'outline'}
          icon={status === 'new' ? 'pricetag-outline' : 'chatbubble-ellipses-outline'}
          style={{ flex: 1 }}
          onPress={open}
        />
      </Row>
    </Card>
  );
}
