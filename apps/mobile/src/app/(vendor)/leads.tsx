import { useState } from 'react';
import { View } from 'react-native';
import { Badge, Button, Card, Row, Screen, T } from '../../components/ui';
import { ar } from '../../lib/format';
import { colors, space } from '../../theme';

type Lead = { id: string; couple: string; event: string; date: string; guests: number; message: string; status: 'new' | 'quoted' | 'won' };

const SAMPLE: Lead[] = [
  { id: 'l1', couple: 'نورة وفيصل', event: 'ليلة الزفاف', date: '١٤ مارس ٢٠٢٧', guests: 400, message: 'نبي تنسيق زهور للكوشة والطاولات، الألوان أبيض وذهبي.', status: 'new' },
  { id: 'l2', couple: 'سارة وعبدالله', event: 'الملكة', date: '٢ فبراير ٢٠٢٧', guests: 120, message: 'باقة عروس وتزيين بسيط للمجلس.', status: 'new' },
  { id: 'l3', couple: 'ريم ومحمد', event: 'ليلة الحناء', date: '٢٠ يناير ٢٠٢٧', guests: 80, message: 'نحتاج زهور ملونة لجلسة الحناء.', status: 'quoted' },
];

const STATUS = { new: { label: 'جديد', tone: 'green' as const }, quoted: { label: 'تم إرسال العرض', tone: 'gold' as const }, won: { label: 'تم الحجز', tone: 'grey' as const } };

export default function Leads() {
  const [leads, setLeads] = useState(SAMPLE);
  return (
    <Screen>
      <T variant="title">طلبات العرسان</T>
      <T color={colors.textMuted}>ردّوا على الطلبات وأرسلوا عروض الأسعار من هنا. المحادثات تبقى داخل التطبيق.</T>
      {leads.map((l) => (
        <Card key={l.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T variant="heading">{l.couple}</T>
            <Badge label={STATUS[l.status].label} tone={STATUS[l.status].tone} />
          </Row>
          <T variant="caption" color={colors.textMuted}>
            {l.event} · {l.date} · {ar(l.guests)} ضيف
          </T>
          <T>{l.message}</T>
          {l.status === 'new' ? (
            <View style={{ gap: space.sm }}>
              <Button
                title="إرسال عرض سعر"
                icon="pricetag"
                onPress={() => setLeads((xs) => xs.map((x) => (x.id === l.id ? { ...x, status: 'quoted' } : x)))}
              />
            </View>
          ) : null}
        </Card>
      ))}
    </Screen>
  );
}
