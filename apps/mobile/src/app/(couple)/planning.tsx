import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Card, Chip, Progress, Row, Screen, T } from '../../components/ui';
import { CHECKLIST_TEMPLATE, EVENT_TYPES } from '../../data/planning';
import { regionById } from '../../data/regions';
import { ar, formatNumber, formatPrice, toWesternDigits } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, space } from '../../theme';

export default function Planning() {
  const [view, setView] = useState<'tasks' | 'budget'>('tasks');
  return (
    <Screen>
      <T variant="title">التخطيط</T>
      <Row>
        <Chip label="قائمة المهام" icon="checkbox" selected={view === 'tasks'} onPress={() => setView('tasks')} />
        <Chip label="الميزانية" icon="wallet" selected={view === 'budget'} onPress={() => setView('budget')} />
      </Row>
      {view === 'tasks' ? <Tasks /> : <Budget />}
    </Screen>
  );
}

function Tasks() {
  const { wedding, checklistDone, toggleTask } = useStore();
  const events = wedding?.events ?? [];
  const tasks = CHECKLIST_TEMPLATE.filter((t) => !t.event || events.includes(t.event));
  const done = tasks.filter((t) => checklistDone.includes(t.id)).length;
  return (
    <>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="heading">تقدّمكم</T>
          <T variant="label" color={colors.primary}>
            {ar(done)} من {ar(tasks.length)}
          </T>
        </Row>
        <Progress value={tasks.length ? done / tasks.length : 0} />
      </Card>
      {tasks.map((t) => {
        const checked = checklistDone.includes(t.id);
        const ev = EVENT_TYPES.find((e) => e.id === t.event);
        return (
          <Pressable key={t.id} onPress={() => toggleTask(t.id)} accessibilityRole="checkbox" accessibilityState={{ checked }}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <Ionicons name={checked ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={checked ? colors.success : colors.border} />
              <View style={{ flex: 1 }}>
                <T style={checked ? { textDecorationLine: 'line-through', color: colors.textMuted } : undefined}>{t.title}</T>
                <T variant="caption" color={colors.textMuted}>
                  {monthsLabel(t.monthsBefore)}
                  {ev ? ` · ${ev.name}` : ''}
                </T>
              </View>
            </Card>
          </Pressable>
        );
      })}
    </>
  );
}

function Budget() {
  const { budget, updateBudget, region } = useStore();
  const currency = regionById(region).currency;
  const est = budget.reduce((s, b) => s + b.estimated, 0);
  const act = budget.reduce((s, b) => s + b.actual, 0);
  return (
    <>
      <Card>
        <T variant="heading">المجموع</T>
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={colors.textMuted}>المتوقع</T>
          <T variant="label">{formatPrice(est, currency)}</T>
        </Row>
        <Row style={{ justifyContent: 'space-between' }}>
          <T color={colors.textMuted}>المدفوع</T>
          <T variant="label" color={colors.primary}>
            {formatPrice(act, currency)}
          </T>
        </Row>
        <Progress value={est ? act / est : 0} color={act > est ? colors.danger : colors.primary} />
      </Card>
      {budget.map((b) => (
        <Card key={b.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row gap={6}>
              <T variant="heading">{b.title}</T>
              {b.isPrivate ? <Ionicons name="lock-closed" size={14} color={colors.gold} /> : null}
            </Row>
            <T variant="caption" color={colors.textMuted}>
              متوقع {formatNumber(b.estimated)}
            </T>
          </Row>
          {b.isPrivate ? (
            <T variant="caption" color={colors.textMuted}>
              بند خاص: لا يظهر لأفراد العائلة إلا بإذنكم
            </T>
          ) : null}
          <Row>
            <T variant="caption" color={colors.textMuted}>
              المدفوع
            </T>
            <TextInput
              value={b.actual ? ar(b.actual) : ''}
              onChangeText={(t) => updateBudget(b.id, { actual: Number(toWesternDigits(t).replace(/\D/g, '')) || 0 })}
              keyboardType="number-pad"
              placeholder="٠"
              placeholderTextColor={colors.textMuted}
              style={{
                flex: 1,
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: radius.sm,
                paddingHorizontal: space.sm,
                minHeight: 38,
                fontFamily: fonts.regular,
                color: colors.text,
              }}
            />
            <T variant="caption">{currency}</T>
          </Row>
        </Card>
      ))}
    </>
  );
}

function monthsLabel(m: number): string {
  if (m < 1) return 'قبل أسبوعين';
  if (m === 1) return 'قبل شهر';
  if (m === 2) return 'قبل شهرين';
  if (m <= 10) return `قبل ${ar(m)} أشهر`;
  return `قبل ${ar(m)} شهرًا`;
}
