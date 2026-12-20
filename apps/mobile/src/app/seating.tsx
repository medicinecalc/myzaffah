import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ToolPage } from '../components/ToolPage';
import { Button, Card, Chip, Field, Progress, Row, T, Tag } from '../components/ui';
import type { SeatTable } from '../data/planning';
import { ar, toWesternDigits } from '../lib/format';
import { t } from '../lib/i18n';
import { useStore } from '../state/AppStore';
import { colors } from '../theme';

/** Seating chart: tables, their seats and which households sit at each. */
export default function Seating() {
  const { tables, setTables, guests, wedding } = useStore();
  const separate = wedding?.halls === 'separate';
  const [open, setOpen] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [seats, setSeats] = useState('10');
  const [section, setSection] = useState<SeatTable['section']>(separate ? 'women' : 'all');
  const seated = new Set(tables.flatMap((tb) => tb.guestIds));
  const waiting = guests.filter((g) => !seated.has(g.id) && g.rsvp !== 'no');
  const used = (tb: SeatTable) => tb.guestIds.reduce((s, id) => s + (guests.find((g) => g.id === id)?.count ?? 0), 0);
  const update = (id: string, f: (tb: SeatTable) => SeatTable) => setTables(tables.map((tb) => (tb.id === id ? f(tb) : tb)));

  return (
    <ToolPage title={t('مخطط الجلوس')} subtitle={t('{0} بيوت بانتظار مقعد', { 0: ar(waiting.length) })}>
      <View style={styles.grid}>
        {tables.map((tb) => {
          const n = used(tb);
          const fits = (count: number, sec: string) => n + count <= tb.seats && (!separate || tb.section === 'all' || sec === 'all' || sec === tb.section);
          return (
            <Card key={tb.id} style={[styles.table, open === tb.id && { borderColor: colors.gold }]}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Row gap={8}>
                  <View style={styles.round}>
                    <Ionicons name="restaurant-outline" size={16} color={colors.royal} />
                  </View>
                  <T variant="heading" style={{ fontSize: 16 }}>
                    {tb.name}
                  </T>
                </Row>
                {separate && tb.section !== 'all' ? <Tag label={tb.section === 'women' ? t('النساء') : t('الرجال')} tone={tb.section === 'women' ? 'pink' : 'royal'} /> : null}
              </Row>
              <T variant="caption" color={n > tb.seats ? colors.crimson : colors.textMuted}>
                {t('{0} من {1} مقعدًا', { 0: ar(n), 1: ar(tb.seats) })}
              </T>
              <Progress value={Math.min(1, n / tb.seats)} color={colors.royal} track={colors.royalSoft} />
              <Row gap={6} style={{ flexWrap: 'wrap' }}>
                {tb.guestIds.map((id) => {
                  const g = guests.find((x) => x.id === id);
                  return g ? <Chip key={id} label={`${g.name} (${ar(g.count)}) ✕`} onPress={() => update(tb.id, (x) => ({ ...x, guestIds: x.guestIds.filter((y) => y !== id) }))} /> : null;
                })}
              </Row>
              {open === tb.id ? (
                <View style={{ gap: 8 }}>
                  <T variant="caption" color={colors.textMuted}>
                    {t('اختاروا بيتًا لإجلاسه هنا')}
                  </T>
                  <Row gap={6} style={{ flexWrap: 'wrap' }}>
                    {waiting.filter((g) => fits(g.count, g.section)).map((g) => (
                      <Chip key={g.id} label={`${g.name} (${ar(g.count)})`} icon="add" onPress={() => update(tb.id, (x) => ({ ...x, guestIds: [...x.guestIds, g.id] }))} />
                    ))}
                  </Row>
                  <Row gap={8}>
                    <Button title={t('تم')} small onPress={() => setOpen(null)} />
                    <Button title={t('حذف الطاولة')} kind="ghost" small onPress={() => setTables(tables.filter((x) => x.id !== tb.id))} />
                  </Row>
                </View>
              ) : (
                <Button title={t('إجلاس ضيوف')} kind="outline" small icon="person-add-outline" onPress={() => setOpen(tb.id)} />
              )}
            </Card>
          );
        })}
      </View>

      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('طاولة جديدة')}</T>
        <Row gap={10} style={{ alignItems: 'flex-start' }}>
          <View style={{ flex: 1 }}>
            <Field label={t('الاسم')} value={name} onChangeText={setName} placeholder={t('مثال: طاولة ٣')} />
          </View>
          <View style={{ width: 90 }}>
            <Field label={t('المقاعد')} value={seats} onChangeText={setSeats} keyboardType="number-pad" />
          </View>
        </Row>
        {separate ? (
          <Row>
            <Chip label={t('النساء')} selected={section === 'women'} onPress={() => setSection('women')} />
            <Chip label={t('الرجال')} selected={section === 'men'} onPress={() => setSection('men')} />
          </Row>
        ) : null}
        <Button
          title={t('إضافة')}
          icon="add"
          disabled={!name.trim() || !(Number(toWesternDigits(seats)) > 0)}
          onPress={() => {
            setTables([...tables, { id: `tb-${Date.now()}`, name: name.trim(), seats: Number(toWesternDigits(seats)), section, guestIds: [] }]);
            setName('');
          }}
        />
      </Card>
    </ToolPage>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 12 },
  table: { gap: 8 },
  round: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.royalSoft, alignItems: 'center', justifyContent: 'center' },
});
