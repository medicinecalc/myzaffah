import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Ring, StarPattern } from '../../components/Pattern';
import { Card, PageTitle, Progress, Row, Screen, T, Tag } from '../../components/ui';
import { SiteFooter, Wrap } from '../../components/web/Site';
import { CHECKLIST_TEMPLATE, EVENT_TYPES } from '../../data/planning';
import { cityById, regionById } from '../../data/regions';
import { ar, daysUntil, formatGregorian, formatHijri } from '../../lib/format';
import { useWide } from '../../lib/layout';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius } from '../../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

/**
 * Planning hub. sam asked to leave the budget out (it adds friction and stops people reaching vendors),
 * so planning is the checklist plus the tools: timeline, seating, invitation and RSVP page, wedding team and bookings.
 */
export default function Planning() {
  const wide = useWide();
  if (wide) return <DesktopPlanning />;
  return (
    <Screen>
      <PageTitle title={t('التخطيط')} subtitle={t('خطوة بخطوة حتى ليلة العمر')} />
      <Progress_ />
      <View style={{ gap: 10 }}>
        <T variant="heading">{t('أدوات التخطيط')}</T>
        <Tools />
      </View>
      <View style={{ gap: 10 }}>
        <T variant="heading">{t('قائمة المهام')}</T>
        <Tasks />
      </View>
    </Screen>
  );
}

function useTasks() {
  const { wedding, checklistDone } = useStore();
  const events = wedding?.events ?? [];
  const tasks = CHECKLIST_TEMPLATE.filter((x) => !x.event || events.length === 0 || events.includes(x.event));
  const done = tasks.filter((x) => checklistDone.includes(x.id)).length;
  const next = tasks.find((x) => !checklistDone.includes(x.id));
  return { tasks, done, next };
}

function Progress_() {
  const { tasks, done, next } = useTasks();
  return (
    <Card raised style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <Ring value={done} max={Math.max(1, tasks.length)} label={ar(done)} sub={t('من {0}', { 0: ar(tasks.length) })} size={86} />
      <View style={{ flex: 1, gap: 4 }}>
        <T variant="heading">{t('تقدّمكم')}</T>
        <T color={colors.textMuted} style={{ fontSize: 13.5, lineHeight: 22 }}>
          {next ? t('الخطوة التالية: {0}', { 0: t(next.title) }) : t('أنجزتم كل المهام. مبروك مقدمًا!')}
        </T>
      </View>
    </Card>
  );
}

function Tasks() {
  const { checklistDone, toggleTask } = useStore();
  const { tasks } = useTasks();
  return (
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
  );
}

/** Shortcuts to every planning tool, as tiles. */
export function Tools({ columns = 2 }: { columns?: number }) {
  const { timeline, tables, invitation, team, bookingList, guests } = useStore();
  const confirmed = bookingList.filter((b) => b.status === 'confirmed').length;
  const seated = tables.reduce((s, x) => s + x.guestIds.length, 0);
  const tools: { icon: IconName; title: string; sub: string; href: Href; tint: string; fg: string }[] = [
    { icon: 'time-outline', title: t('جدول يوم الفرح'), sub: t('{0} فقرات', { 0: ar(timeline.length) }), href: '/timeline', tint: colors.royalSoft, fg: colors.royal },
    { icon: 'grid-outline', title: t('توزيع الطاولات'), sub: t('{0} طاولات · {1} من {2} بيوت', { 0: ar(tables.length), 1: ar(seated), 2: ar(guests.length) }), href: '/seating', tint: colors.goldSoft, fg: colors.goldText },
    { icon: 'mail-open-outline', title: t('بطاقة الدعوة'), sub: invitation ? t('جاهزة للإرسال') : t('اختاروا التصميم'), href: '/invitation', tint: colors.crimsonSoft, fg: colors.crimson },
    { icon: 'globe-outline', title: t('صفحة الفرح والردود'), sub: t('رابط واحد للضيوف'), href: '/rsvp/demo', tint: colors.primarySoft, fg: colors.primary },
    { icon: 'people-circle-outline', title: t('فريق الفرح'), sub: t('{0} من العائلة', { 0: ar(team.length) }), href: '/team', tint: colors.royalSoft, fg: colors.royal },
    { icon: 'calendar-outline', title: t('حجوزاتي'), sub: t('{0} حجوزات مؤكدة', { 0: ar(confirmed) }), href: '/bookings', tint: colors.goldSoft, fg: colors.goldText },
    { icon: 'storefront-outline', title: t('مدير مقدمي الخدمات'), sub: t('المحفوظون ومن تواصلتم معهم'), href: '/manager', tint: colors.primarySoft, fg: colors.primary },
  ];
  return (
    <View style={styles.tools}>
      {tools.map((x) => (
        <Pressable key={x.title} onPress={() => router.push(x.href)} style={[styles.tool, { width: columns === 2 ? '48.5%' : `${100 / columns - 1.5}%` }]} accessibilityRole="link">
          {(st) => (
            <>
              <View style={[styles.toolIcon, { backgroundColor: x.tint }, (st as { hovered?: boolean }).hovered && { transform: [{ scale: 1.06 }] }]}>
                <Ionicons name={x.icon} size={22} color={x.fg} />
              </View>
              <T variant="label" weight="semibold" style={{ fontSize: 14.5 }}>
                {x.title}
              </T>
              <T variant="caption" color={colors.textMuted} numberOfLines={1}>
                {x.sub}
              </T>
            </>
          )}
        </Pressable>
      ))}
    </View>
  );
}

function monthsLabel(m: number): string {
  if (m < 1) return t('قبل أسبوعين');
  if (m === 1) return t('قبل شهر');
  if (m === 2) return t('قبل شهرين');
  if (m <= 10) return t('قبل {0} أشهر', { 0: ar(m) });
  return t('قبل {0} شهرًا', { 0: ar(m) });
}

/** Side menu shared by the desktop planning pages. */
export const PLAN_LINKS: [string, Href][] = [
  ['نظرة عامة', '/planning'],
  ['جدول يوم الفرح', '/timeline'],
  ['توزيع الطاولات', '/seating'],
  ['بطاقة الدعوة', '/invitation'],
  ['الضيوف والردود', '/guests'],
  ['فريق الفرح', '/team'],
  ['حجوزاتي', '/bookings'],
  ['الرسائل', '/inbox'],
];

/** The planning dashboard on the desktop website: countdown, checklist, today's timeline and tools. */
function DesktopPlanning() {
  const { session, wedding, checklistDone, toggleTask, region, guests, timeline, bookingList } = useStore();
  const { tasks, done } = useTasks();
  const date = wedding?.date ? new Date(wedding.date) : null;
  const hall = wedding ? cityById(wedding.cityId) : undefined;
  const people = (r: string) => guests.filter((g) => g.rsvp === r).reduce((s, g) => s + g.count, 0);
  const name = session?.kind === 'couple' ? session.name : '';
  const confirmed = bookingList.filter((b) => b.status === 'confirmed').length;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
      <Wrap style={{ flexDirection: 'row', gap: 32, paddingTop: 32, alignItems: 'flex-start' }}>
        <PlanSide active="/planning" greeting={t(regionById(region).greeting)} name={name} />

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
              <BandStat label={t('حجوزات مؤكدة')} value={ar(confirmed)} />
              <BandStat label={t('أكدوا الحضور')} value={ar(people('yes'))} />
            </View>
          </View>

          <View style={styles.deskCard}>
            <T variant="section" style={{ marginBottom: 12 }}>
              {t('أدوات التخطيط')}
            </T>
            <Tools columns={4} />
          </View>

          <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
            <View style={[styles.deskCard, { flex: 1.3 }]}>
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
                <T variant="section">{t('جدول يوم الفرح')}</T>
                <Pressable onPress={() => router.push('/timeline')} accessibilityRole="link">
                  <T variant="label" color={colors.goldText}>
                    {t('تعديل')}
                  </T>
                </Pressable>
              </Row>
              {timeline.map((x, i) => (
                <Row key={x.id} gap={14} style={{ minHeight: 48, alignItems: 'flex-start' }}>
                  <View style={{ alignItems: 'center', width: 14, alignSelf: 'stretch' }}>
                    <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: i % 2 ? colors.royal : colors.gold, marginTop: 5 }} />
                    {i < timeline.length - 1 ? <View style={{ flex: 1, width: 2, backgroundColor: colors.goldTrack }} /> : null}
                  </View>
                  <T variant="label" weight="bold" color={colors.royal} style={{ width: 54 }}>
                    {ar(x.time)}
                  </T>
                  <T style={{ flex: 1, fontSize: 14.5, lineHeight: 22 }}>{t(x.title)}</T>
                </Row>
              ))}
            </View>
          </View>
        </View>
      </Wrap>
      <View style={{ flex: 1 }} />
      <SiteFooter />
    </ScrollView>
  );
}

/** The left-hand menu of the desktop planning pages. */
export function PlanSide({ active, greeting, name }: { active: string; greeting?: string; name?: string }) {
  return (
    <View style={{ width: 240, gap: 4 }}>
      {name !== undefined ? (
        <View style={{ paddingHorizontal: 14, paddingBottom: 14 }}>
          <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
            {greeting}
          </T>
          <T style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 34 }}>{name}</T>
        </View>
      ) : null}
      {PLAN_LINKS.map(([label, href]) => {
        const on = href === active;
        return (
          <Pressable key={label} onPress={() => router.push(href)} style={[styles.sideLink, on && { backgroundColor: colors.primary }]} accessibilityRole="link">
            <T variant="label" color={on ? '#FAF6EE' : colors.body} style={{ fontSize: 15, fontFamily: on ? fonts.semibold : fonts.medium }}>
              {t(label)}
            </T>
          </Pressable>
        );
      })}
    </View>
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

const styles = StyleSheet.create({
  task: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 14 },
  check: { width: 26, height: 26, borderRadius: 13, borderWidth: 1.5, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  checkOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tool: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 14, gap: 6 },
  toolIcon: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  sideLink: { minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center' },
  band: { backgroundColor: colors.primary, borderRadius: 24, paddingVertical: 28, paddingHorizontal: 32, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between' },
  bandStat: { backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(231,201,138,0.4)', borderRadius: 16, paddingVertical: 12, paddingHorizontal: 18, minWidth: 130 },
  deskCard: { backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 24 },
  deskTask: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 46, borderBottomWidth: 1, borderBottomColor: colors.goldTrack },
});
