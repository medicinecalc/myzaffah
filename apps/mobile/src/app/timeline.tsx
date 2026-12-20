import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ToolPage } from '../components/ToolPage';
import { Button, Card, Field, Row, T } from '../components/ui';
import { TIMELINE_TEMPLATE, type TimelineItem } from '../data/planning';
import { ar, toWesternDigits } from '../lib/format';
import { t } from '../lib/i18n';
import { useStore } from '../state/AppStore';
import { colors, fonts } from '../theme';

const sortKey = (time: string) => {
  const [h, m] = toWesternDigits(time).split(':').map(Number);
  // The evening runs past midnight, so early-morning times sort after the night.
  return ((h ?? 0) < 6 ? (h ?? 0) + 24 : (h ?? 0)) * 60 + (m ?? 0);
};

/** The schedule of the wedding day. Guests see it on the wedding page. */
export default function Timeline() {
  const { timeline, setTimeline } = useStore();
  const [time, setTime] = useState('');
  const [title, setTitle] = useState('');
  const valid = /^\d{1,2}:\d{2}$/.test(toWesternDigits(time.trim())) && title.trim();
  const sorted = [...timeline].sort((a, b) => sortKey(a.time) - sortKey(b.time));

  const add = () => {
    const item: TimelineItem = { id: `tl-${Date.now()}`, time: toWesternDigits(time.trim()).padStart(5, '0'), title: title.trim() };
    setTimeline([...timeline, item]);
    setTime('');
    setTitle('');
  };

  return (
    <ToolPage title={t('برنامج يوم الفرح')} subtitle={t('يظهر للضيوف في صفحة الدعوة')}>
      <View style={{ gap: 0 }}>
        {sorted.map((it, i) => (
          <Row key={it.id} gap={14} style={{ alignItems: 'stretch' }}>
            <View style={{ alignItems: 'center', width: 18 }}>
              <View style={[styles.dot, i === 0 && { backgroundColor: colors.gold }]} />
              {i < sorted.length - 1 ? <View style={styles.line} /> : null}
            </View>
            <View style={styles.item}>
              <T style={{ fontFamily: fonts.semibold, writingDirection: 'ltr', width: 56 }} color={colors.goldText}>
                {ar(it.time)}
              </T>
              <T style={{ flex: 1, fontSize: 14.5 }}>{t(it.title)}</T>
              <Pressable onPress={() => setTimeline(timeline.filter((x) => x.id !== it.id))} hitSlop={8} accessibilityLabel={t('حذف')}>
                <Ionicons name="close" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
          </Row>
        ))}
      </View>
      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('إضافة فقرة')}</T>
        <Row gap={10} style={{ alignItems: 'flex-start' }}>
          <View style={{ width: 100 }}>
            <Field label={t('الوقت')} value={time} onChangeText={setTime} placeholder="21:30" keyboardType="numbers-and-punctuation" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label={t('الفقرة')} value={title} onChangeText={setTitle} placeholder={t('مثال: الزفة')} />
          </View>
        </Row>
        <Button title={t('إضافة')} icon="add" disabled={!valid} onPress={add} />
      </Card>
      <Button title={t('استعادة البرنامج المقترح')} kind="ghost" small onPress={() => setTimeline(TIMELINE_TEMPLATE)} />
    </ToolPage>
  );
}

const styles = StyleSheet.create({
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.royal, marginTop: 20 },
  line: { flex: 1, width: 2, backgroundColor: colors.borderStrong },
  item: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 12, marginVertical: 5 },
});
