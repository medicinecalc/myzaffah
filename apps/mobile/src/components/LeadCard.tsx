import { router } from 'expo-router';
import { View } from 'react-native';
import type { Lead } from '../data/leads';
import { ar } from '../lib/format';
import { colors, fonts } from '../theme';
import { Button, Card, Row, T, Tag } from './ui';

const STATUS = {
  new: { label: 'جديد', tone: 'green' as const },
  quoted: { label: 'تم إرسال العرض', tone: 'gold' as const },
  won: { label: 'تم الحجز', tone: 'grey' as const },
};

export function LeadCard({ lead, onQuote }: { lead: Lead; onQuote: () => void }) {
  return (
    <Card style={{ gap: 10 }}>
      <Row gap={10}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.roseSoft, alignItems: 'center', justifyContent: 'center' }}>
          <T style={{ fontFamily: fonts.display, fontSize: 18, lineHeight: 26 }} color={colors.rose}>
            {lead.couple.charAt(0)}
          </T>
        </View>
        <View style={{ flex: 1 }}>
          <T variant="heading" style={{ fontSize: 16 }}>
            {lead.couple}
          </T>
          <T variant="caption" color={colors.textMuted}>
            {lead.event} · {lead.date} · {ar(lead.guests)} ضيف
          </T>
        </View>
        <Tag label={STATUS[lead.status].label} tone={STATUS[lead.status].tone} />
      </Row>
      <T color={colors.body} style={{ fontSize: 14, lineHeight: 23 }}>
        {lead.message}
      </T>
      <Row>
        {lead.status === 'new' ? <Button title="إرسال عرض سعر" small icon="pricetag-outline" style={{ flex: 1 }} onPress={onQuote} /> : null}
        <Button title="محادثة" small kind="outline" icon="chatbubble-ellipses-outline" style={{ flex: 1 }} onPress={() => router.push(`/chat/${lead.chatVendorId}`)} />
      </Row>
    </Card>
  );
}
