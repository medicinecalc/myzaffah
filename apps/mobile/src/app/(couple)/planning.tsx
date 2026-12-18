import { t, writingDirection } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ring, StarPattern } from '../../components/Pattern';
import { Card, PageTitle, Progress, Row, Screen, Segmented, T, Tag } from '../../components/ui';
import { CHECKLIST_TEMPLATE, EVENT_TYPES } from '../../data/planning';
import { regionById } from '../../data/regions';
import { convert, convertBack, currencySymbol } from '../../lib/currency';
import { ar, formatPrice, toWesternDigits } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow } from '../../theme';

export default function Planning() {
  const [view, setView] = useState<'tasks' | 'budget'>('tasks');
  return (
    <Screen>
      <PageTitle title={t('التخطيط')} subtitle={t('خطوة بخطوة حتى ليلة العمر')} />
      <Segmented
        value={view}
        onChange={setView}
        options={[
          { id: 'tasks', label: t('قائمة المهام'), icon: 'checkbox-outline' },
          { id: 'budget', label: t('الميزانية'), icon: 'wallet-outline' },
        ]}
      />
      {view === 'tasks' ? <Tasks /> : <Budget />}
    </Screen>
  );
}

function Tasks() {
  const { wedding, checklistDone, toggleTask } = useStore();
  const events = wedding?.events ?? [];
  const tasks = CHECKLIST_TEMPLATE.filter((t) => !t.event || events.length === 0 || events.includes(t.event));
  const done = tasks.filter((t) => checklistDone.includes(t.id)).length;
  const next = tasks.find((t) => !checklistDone.includes(t.id));
  return (
    <>
      <Card raised style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Ring value={done} max={Math.max(1, tasks.length)} label={ar(done)} sub={t('من {0}', { 0: ar(tasks.length) })} size={86} />
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="heading">{t('تقدّمكم')}</T>
          <T color={colors.textMuted} style={{ fontSize: 13.5, lineHeight: 22 }}>
            {next ? t('الخطوة التالية: {0}', { 0: t(next.title) }) : t('أنجزتم كل المهام. مبروك مقدمًا!')}
          </T>
        </View>
      </Card>
      <View style={{ gap: 10 }}>
        {tasks.map((task) => {
          const checked = checklistDone.includes(task.id);
          const ev = EVENT_TYPES.find((e) => e.id === task.event);
          return (
            <Pressable key={task.id} onPress={() => toggleTask(task.id)} accessibilityRole="checkbox" accessibilityState={{ checked }} style={styles.task}>
              <View style={[styles.check, checked && styles.checkOn]}>{checked ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}</View>
              <View style={{ flex: 1, gap: 4 }}>
                <T style={[{ fontSize: 14.5, lineHeight: 23 }, checked && { textDecorationLine: 'line-through', color: colors.textMuted }]}>{t(task.title)}</T>
                <Row gap={6}>
                  <T variant="caption" color={colors.textMuted}>
                    {monthsLabel(task.monthsBefore)}
                  </T>
                  {ev ? <Tag label={t(ev.name)} tone="gold" /> : null}
                </Row>
              </View>
            </Pressable>
          );
        })}
      </View>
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
      <View style={styles.total}>
        <StarPattern id="budget" opacity={0.1} />
        <T variant="caption" color={colors.goldLight} style={{ fontSize: 13 }}>
          {t('الميزانية المتوقعة')}
        </T>
        <T style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 46 }} color="#FAF6EE">
          {formatPrice(est, currency)}
        </T>
        <Progress value={est ? act / est : 0} track="rgba(255,255,255,0.15)" color={act > est ? '#E58A80' : colors.gold} />
        <T variant="caption" color={colors.onPrimaryMuted}>
          {t('دفعتم {0} حتى الآن', { 0: formatPrice(act, currency) })}
        </T>
      </View>
      {budget.map((b) => (
        <Card key={b.id} style={{ gap: 10 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row gap={6}>
              <T variant="heading" style={{ fontSize: 16 }}>
                {t(b.title)}
              </T>
              {b.isPrivate ? <Tag label={t('خاص')} icon="lock-closed" tone="gold" /> : null}
            </Row>
            <T variant="caption" color={colors.textMuted}>
              {t('متوقع {0}', { 0: formatPrice(b.estimated, currency) })}
            </T>
          </Row>
          {b.isPrivate ? (
            <T variant="caption" color={colors.textMuted}>
              {t('لا يظهر لأفراد العائلة إلا بإذنكم')}
            </T>
          ) : null}
          <Row>
            <T variant="caption" color={colors.textMuted}>
              {t('المدفوع')}
            </T>
            <TextInput
              value={b.actual ? ar(convert(b.actual, currency)) : ''}
              onChangeText={(txt) => updateBudget(b.id, { actual: convertBack(Number(toWesternDigits(txt).replace(/\D/g, '')) || 0, currency) })}
              keyboardType="number-pad"
              placeholder={t('٠')}
              placeholderTextColor={colors.textMuted}
              style={[styles.amount, { writingDirection: writingDirection() }]}
            />
            <T variant="caption">{currencySymbol()}</T>
          </Row>
        </Card>
      ))}
    </>
  );
}

function monthsLabel(m: number): string {
  if (m < 1) return t('قبل أسبوعين');
  if (m === 1) return t('قبل شهر');
  if (m === 2) return t('قبل شهرين');
  if (m <= 10) return t('قبل {0} أشهر', { 0: ar(m) });
  return t('قبل {0} شهرًا', { 0: ar(m) });
}

const styles = StyleSheet.create({
  task: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 14 },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  total: { backgroundColor: colors.primary, borderRadius: radius.xxl, padding: 20, gap: 8, overflow: 'hidden', ...shadow },
  amount: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    minHeight: 42,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.bg,
  },
});
