import { t, writingDirection } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Ring, StarPattern } from '../../components/Pattern';
import { Card, PageTitle, Progress, Row, Screen, Segmented, T, Tag } from '../../components/ui';
import { CHECKLIST_TEMPLATE, EVENT_TYPES } from '../../data/planning';
import { regionById } from '../../data/regions';
import { convert, convertBack, currencySymbol } from '../../lib/currency';
import { ar, formatNumber, formatPrice, toWesternDigits } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow } from '../../theme';
import { router, type Href } from 'expo-router';
import { ScrollView } from 'react-native';
import { SiteFooter, Wrap } from '../../components/web/Site';
import { useWide } from '../../lib/layout';
import { cityById } from '../../data/regions';
import { daysUntil, formatGregorian, formatHijri } from '../../lib/format';

export default function Planning() {
  const wide = useWide();
  const [view, setView] = useState<'tasks' | 'budget'>('tasks');
  if (wide) return <DesktopPlanning />;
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
  sideLink: { minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center' },
  band: { backgroundColor: colors.primary, borderRadius: 24, paddingVertical: 28, paddingHorizontal: 32, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' },
  bandStat: { backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(231,201,138,0.4)', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 18, minWidth: 130 },
  deskCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 24 },
  deskTask: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, borderBottomWidth: 1, borderBottomColor: colors.goldTrack },
  budgetRow: { gap: 10, minHeight: 50, borderTopWidth: 1, borderTopColor: colors.border },
  goldBtn: { minHeight: 46, paddingHorizontal: 22, borderRadius: 23, backgroundColor: colors.gold, justifyContent: 'center' },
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

/** The planning dashboard on the desktop website: a side menu, the countdown, tasks, budget and guests together. */
function DesktopPlanning() {
  const { session, wedding, checklistDone, toggleTask, budget, updateBudget, region, guests } = useStore();
  const currency = regionById(region).currency;
  const events = wedding?.events ?? [];
  const tasks = CHECKLIST_TEMPLATE.filter((x) => !x.event || events.length === 0 || events.includes(x.event));
  const done = tasks.filter((x) => checklistDone.includes(x.id)).length;
  const est = budget.reduce((s, b) => s + b.estimated, 0);
  const act = budget.reduce((s, b) => s + b.actual, 0);
  const date = wedding?.date ? new Date(wedding.date) : null;
  const hall = wedding ? cityById(wedding.cityId) : undefined;
  const people = (r: string) => guests.filter((g) => g.rsvp === r).reduce((s, g) => s + g.count, 0);
  const total = guests.reduce((s, g) => s + g.count, 0);
  const name = session?.kind === 'couple' ? session.name : '';

  const side: [string, Href, boolean?][] = [
    [t('نظرة عامة'), '/planning', true],
    [t('الضيوف والردود'), '/guests'],
    [t('مدير الخدمات'), '/manager'],
    [t('الرسائل'), '/inbox'],
    [t('معلومات الفرح'), '/account'],
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
      <Wrap style={{ flexDirection: 'row', gap: 32, paddingTop: 32, alignItems: 'flex-start' }}>
        <View style={{ width: 240, gap: 4 }}>
          <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
            <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
              {t(regionById(region).greeting)}
            </T>
            <T style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 34 }}>{name}</T>
          </View>
          {side.map(([label, href, on]) => (
            <Pressable key={label} onPress={() => router.push(href)} style={[styles.sideLink, on && { backgroundColor: colors.primary }]} accessibilityRole="link">
              <T variant="label" color={on ? '#FAF6EE' : colors.body} style={{ fontSize: 15, fontFamily: on ? fonts.semibold : fonts.medium }}>
                {label}
              </T>
            </Pressable>
          ))}
        </View>

        <View style={{ flex: 1, minWidth: 0, gap: 24 }}>
          <View style={styles.band}>
            <StarPattern id="plan-band" opacity={0.12} size={44} />
            <View style={{ gap: 4 }}>
              <T variant="calligraphy" color={colors.goldLight} style={{ fontSize: 22, lineHeight: 36 }}>
                {t('باقي على الزفاف')}
              </T>
              <T style={{ fontFamily: fonts.display, fontSize: 52, lineHeight: 66 }} color="#FAF6EE">
                {date ? t('{0} يومًا', { 0: ar(daysUntil(date)) }) : t('حددوا التاريخ')}
              </T>
              <T variant="label" color="#D8E4DE" style={{ fontFamily: fonts.regular }}>
                {date ? `${formatGregorian(date)} · ${formatHijri(date)}` : t('من معلومات الفرح في حسابكم')}
                {hall ? ` · ${t(hall.name)}` : ''}
              </T>
            </View>
            <View style={{ flexDirection: 'row', gap: 14, flexWrap: 'wrap' }}>
              <BandStat label={t('المهام')} value={`${ar(done)} / ${ar(tasks.length)}`} />
              <BandStat label={t('المدفوع')} value={formatPrice(act, currency)} />
              <BandStat label={t('أكدوا الحضور')} value={ar(people('yes'))} />
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
            <View style={[styles.deskCard, { flex: 1 }]}>
              <Row style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                <T variant="section">{t('قائمة المهام')}</T>
                <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
                  {t('أنجزتم {0} من {1} مهمة', { 0: ar(done), 1: ar(tasks.length) })}
                </T>
              </Row>
              <Progress value={tasks.length ? done / tasks.length : 0} color={colors.primary} />
              <View style={{ marginTop: 8 }}>
                {tasks.map((task) => {
                  const checked = checklistDone.includes(task.id);
                  return (
                    <Pressable key={task.id} onPress={() => toggleTask(task.id)} accessibilityRole="checkbox" accessibilityState={{ checked }} style={styles.deskTask}>
                      <View style={[styles.check, { width: 22, height: 22, borderRadius: 6 }, checked && styles.checkOn]}>{checked ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}</View>
                      <T style={[{ flex: 1, fontSize: 14.5, lineHeight: 22 }, checked && { textDecorationLine: 'line-through', color: colors.textMuted }]}>{t(task.title)}</T>
                      <T variant="caption" color={colors.textMuted}>
                        {monthsLabel(task.monthsBefore)}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={[styles.deskCard, { flex: 1 }]}>
              <Row style={{ justifyContent: 'space-between', marginBottom: 8 }}>
                <T variant="section">{t('الميزانية')}</T>
                <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
                  {t('متوقع {0}', { 0: formatPrice(est, currency) })}
                </T>
              </Row>
              <Progress value={est ? act / est : 0} color={act > est ? colors.danger : colors.gold} />
              <T variant="caption" color={colors.body} style={{ fontSize: 13, marginTop: 6 }}>
                {t('دفعتم {0} حتى الآن', { 0: formatPrice(act, currency) })}
              </T>
              <Row style={[styles.budgetRow, { borderTopWidth: 0, marginTop: 8 }]}>
                <T variant="caption" color={colors.textMuted} style={{ flex: 1.3 }}>
                  {t('البند')}
                </T>
                <T variant="caption" color={colors.textMuted} style={{ flex: 1 }}>
                  {t('المتوقع')}
                </T>
                <T variant="caption" color={colors.textMuted} style={{ flex: 1 }}>
                  {t('المدفوع ({0})', { 0: currencySymbol() })}
                </T>
              </Row>
              {budget.map((b) => (
                <Row key={b.id} style={styles.budgetRow}>
                  <Row gap={6} style={{ flex: 1.3 }}>
                    <T style={{ fontSize: 14.5 }}>{t(b.title)}</T>
                    {b.isPrivate ? <Ionicons name="lock-closed" size={13} color={colors.gold} accessibilityLabel={t('خاص')} /> : null}
                  </Row>
                  <T style={{ flex: 1, fontSize: 14 }} color={colors.body}>
                    {formatNumber(convert(b.estimated, currency))}
                  </T>
                  <View style={{ flex: 1 }}>
                    <TextInput
                      value={b.actual ? ar(convert(b.actual, currency)) : ''}
                      onChangeText={(txt) => updateBudget(b.id, { actual: convertBack(Number(toWesternDigits(txt).replace(/\D/g, '')) || 0, currency) })}
                      placeholder={t('٠')}
                      placeholderTextColor={colors.textMuted}
                      accessibilityLabel={t('المدفوع')}
                      style={[styles.amount, { minHeight: 36, writingDirection: writingDirection() }]}
                    />
                  </View>
                </Row>
              ))}
            </View>
          </View>

          <View style={[styles.deskCard, { flexDirection: 'row', alignItems: 'center', gap: 28, flexWrap: 'wrap' }]}>
            <View style={{ flex: 1, minWidth: 240, gap: 4 }}>
              <T variant="section">{t('الضيوف والدعوات')}</T>
              <T color={colors.body} style={{ fontSize: 14.5 }}>
                {t('{0} ضيفًا في {1} بيتًا. أرسلوا الدعوات عبر واتساب أو حمّلوا البطاقة.', { 0: ar(total), 1: ar(guests.length) })}
              </T>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <GuestStat n={people('yes')} label={t('سيحضرون')} color={colors.success} bg={colors.primarySoft} />
              <GuestStat n={people('pending')} label={t('بانتظار الرد')} color={colors.goldText} bg={colors.goldSoft} />
              <GuestStat n={people('no')} label={t('اعتذروا')} color={colors.rose} bg={colors.roseSoft} />
            </View>
            <Pressable onPress={() => router.push('/guests')} style={styles.goldBtn} accessibilityRole="link">
              <T variant="label" weight="bold" color="#fff" style={{ fontSize: 15 }}>
                {t('إدارة الضيوف')}
              </T>
            </Pressable>
          </View>
        </View>
      </Wrap>
      <View style={{ flex: 1 }} />
      <SiteFooter />
    </ScrollView>
  );
}

function BandStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.bandStat}>
      <T variant="caption" color={colors.onPrimaryMuted} style={{ fontSize: 13 }}>
        {label}
      </T>
      <T variant="heading" color="#FAF6EE" style={{ fontSize: 20, lineHeight: 30 }}>
        {value}
      </T>
    </View>
  );
}

function GuestStat({ n, label, color, bg }: { n: number; label: string; color: string; bg: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, minWidth: 104 }}>
      <T style={{ fontFamily: fonts.bold, fontSize: 24, lineHeight: 32 }} color={color}>
        {ar(n)}
      </T>
      <T variant="caption" color={colors.body} style={{ fontSize: 13 }}>
        {label}
      </T>
    </View>
  );
}
