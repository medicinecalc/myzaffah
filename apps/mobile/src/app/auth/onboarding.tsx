import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Checkbox, Chip, Field, Row, Screen, T } from '../../components/ui';
import { BUDGET_RANGES, EVENT_TYPES, type EventType } from '../../data/planning';
import { REGIONS, citiesIn } from '../../data/regions';
import { formatGregorian, formatHijri } from '../../lib/format';
import { useStore, type Wedding } from '../../state/AppStore';
import { colors, space } from '../../theme';

const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

export default function Onboarding() {
  const { region, setRegion, saveWedding, signInCouple, session, wedding } = useStore();
  const [name, setName] = useState(session?.kind === 'couple' ? session.name : '');
  const [cityId, setCityId] = useState(wedding?.cityId ?? citiesIn(region)[0].id);
  const [date, setDate] = useState<string | null>(wedding?.date ?? null);
  const [events, setEvents] = useState<EventType[]>(wedding?.events ?? ['milka', 'zaffa']);
  const [halls, setHalls] = useState<Wedding['halls']>(wedding?.halls ?? 'together');
  const [budgetRange, setBudget] = useState<string | null>(wedding?.budgetRange ?? null);

  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 15 }, (_, i) => new Date(now.getFullYear(), now.getMonth() + i + 1, 15));
  }, []);

  const pickRegion = (r: (typeof REGIONS)[number]['id']) => {
    setRegion(r);
    setCityId(citiesIn(r)[0].id);
  };

  const toggleEvent = (e: EventType) => setEvents((xs) => (xs.includes(e) ? xs.filter((x) => x !== e) : [...xs, e]));

  const finish = () => {
    if (session?.kind === 'couple') signInCouple(name.trim(), session.contact);
    saveWedding({ cityId, date, events, halls, budgetRange });
    router.replace('/home');
  };

  return (
    <Screen>
      <View style={{ gap: space.xs, marginTop: space.lg }}>
        <T variant="title">مبروك! خلّونا نتعرف على فرحكم</T>
        <T color={colors.textMuted}>نستخدم هذه المعلومات لنقترح عليكم مقدمي خدمات قريبين وقائمة مهام تناسب مناسباتكم. يمكن تعديلها لاحقًا.</T>
      </View>

      <Field label="اسمكم" value={name} onChangeText={setName} placeholder="مثال: نورة وفيصل" />

      <Card>
        <T variant="heading">الدولة والمدينة</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {REGIONS.map((r) => (
            <Chip key={r.id} label={r.name} selected={region === r.id} onPress={() => pickRegion(r.id)} />
          ))}
        </Row>
        <Row style={{ flexWrap: 'wrap' }}>
          {citiesIn(region).map((c) => (
            <Chip key={c.id} label={c.name} icon="location" selected={cityId === c.id} onPress={() => setCityId(c.id)} />
          ))}
        </Row>
      </Card>

      <Card>
        <T variant="heading">متى الفرح تقريبًا؟</T>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip label="لم نحدد بعد" selected={date === null} onPress={() => setDate(null)} />
          {months.map((m) => {
            const iso = m.toISOString().slice(0, 10);
            return (
              <Chip
                key={iso}
                label={`${MONTHS[m.getMonth()]} ${String(m.getFullYear()).replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)])}`}
                selected={date === iso}
                onPress={() => setDate(iso)}
              />
            );
          })}
        </Row>
        {date ? (
          <T variant="caption" color={colors.textMuted}>
            {formatGregorian(new Date(date))} · {formatHijri(new Date(date))}
          </T>
        ) : null}
      </Card>

      <Card>
        <T variant="heading">أي مناسبات تخططون لها؟</T>
        {EVENT_TYPES.map((e) => (
          <Checkbox
            key={e.id}
            checked={events.includes(e.id)}
            onPress={() => toggleEvent(e.id)}
            label={
              <View>
                <T>{e.name}</T>
                <T variant="caption" color={colors.textMuted}>
                  {e.hint}
                </T>
              </View>
            }
          />
        ))}
      </Card>

      <Card>
        <T variant="heading">هل ستكون القاعات مختلطة أم منفصلة؟</T>
        <T variant="caption" color={colors.textMuted}>
          هذا اختياركم. إذا اخترتم منفصلة نفصل أعداد الضيوف والمقاعد ومقدمي الخدمات لقسم الرجال وقسم النساء.
        </T>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip label="معًا (غير منفصلة)" selected={halls === 'together'} onPress={() => setHalls('together')} />
          <Chip label="منفصلة للرجال والنساء" selected={halls === 'separate'} onPress={() => setHalls('separate')} />
        </Row>
      </Card>

      <Card>
        <T variant="heading">الميزانية التقريبية</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {BUDGET_RANGES.map((b) => (
            <Chip key={b.id} label={b.label} selected={budgetRange === b.id} onPress={() => setBudget(b.id)} />
          ))}
        </Row>
      </Card>

      <Button title="ابدأوا التخطيط" icon="sparkles" onPress={finish} disabled={events.length === 0} />
    </Screen>
  );
}
