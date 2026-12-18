import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { StarPattern } from '../../components/Pattern';
import { ArchFrame, Photo, Progress, Rating, Row, Screen, SearchBar, SectionHeader, T } from '../../components/ui';
import { CATEGORIES, categoryById } from '../../data/categories';
import { CHECKLIST_TEMPLATE } from '../../data/planning';
import { cityById, citiesIn, regionById } from '../../data/regions';
import { VENDORS } from '../../data/vendors';
import { ar, daysUntil, formatGregorian, formatHijri } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow, space } from '../../theme';

/** The five shortcuts most couples need first. */
const QUICK = ['halls', 'photographers', 'florists', 'dj', 'cars'];
/** Category tiles shown as a grid; the rest are reached from search. */
const TILES = ['halls', 'photographers', 'kosha', 'makeup', 'henna', 'dresses', 'catering', 'zaffa', 'cakes', 'cards', 'planners', 'travel'];

export default function Home() {
  const { session, wedding, region, ratingFor, checklistDone } = useStore();
  const [q, setQ] = useState('');
  const [quick, setQuick] = useState('florists');
  const reg = regionById(region);
  const city = (wedding && cityById(wedding.cityId)) || citiesIn(region)[0];
  const name = session?.kind === 'couple' ? session.name : '';

  const matches = useMemo(() => {
    const s = q.trim();
    if (!s) return [];
    return CATEGORIES.filter((c) => c.name.includes(s));
  }, [q]);

  const topRated = useMemo(
    () =>
      VENDORS.filter((v) => v.cityId === city.id)
        .sort((a, b) => ratingFor(b.id).rating - ratingFor(a.id).rating)
        .slice(0, 6),
    [city.id, ratingFor],
  );

  const date = wedding?.date ? new Date(wedding.date) : null;
  const done = checklistDone.length;
  const total = CHECKLIST_TEMPLATE.length;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <T variant="caption" color={colors.textMuted} style={{ fontSize: 14 }}>
            {reg.greeting}
          </T>
          <T variant="title" style={{ fontSize: 28 }} numberOfLines={1}>
            {name || 'أهلًا بكم'}
          </T>
        </View>
        <Row gap={8}>
          <Pressable onPress={() => router.push('/account')} style={styles.cityPill} accessibilityLabel="تغيير الدولة والمدينة">
            <Ionicons name="location" size={14} color={colors.gold} />
            <T variant="label" style={{ fontSize: 13 }}>
              {city.name}
            </T>
            <Ionicons name="chevron-down" size={13} color={colors.textMuted} />
          </Pressable>
          <Pressable style={styles.bell} accessibilityLabel="الإشعارات" onPress={() => router.push('/chat/flor-1')}>
            <Ionicons name="notifications-outline" size={19} color={colors.text} />
            <View style={styles.bellDot} />
          </Pressable>
        </Row>
      </Row>

      {/* Countdown card */}
      <Pressable onPress={() => router.push('/planning')} style={styles.countdown} accessibilityRole="button">
        <StarPattern id="countdown" opacity={0.12} />
        <Row style={{ alignItems: 'flex-start', gap: 14 }}>
          <View style={{ flex: 1, gap: 2 }}>
            <T variant="caption" color={colors.goldLight} style={{ fontSize: 13 }}>
              {date ? 'باقي على ليلة العمر' : 'لم تحددوا موعد الفرح بعد'}
            </T>
            {date ? (
              <Row gap={8} style={{ alignItems: 'flex-end' }}>
                <T style={{ fontFamily: fonts.display, fontSize: 52, lineHeight: 64 }} color="#FAF6EE">
                  {ar(daysUntil(date))}
                </T>
                <T style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 44 }} color="#FAF6EE">
                  يومًا
                </T>
              </Row>
            ) : (
              <T variant="section" color="#FAF6EE">
                حددوا التاريخ من التخطيط
              </T>
            )}
            {date ? (
              <T variant="caption" color={colors.onPrimaryMuted}>
                {formatGregorian(date)}
                {formatHijri(date) ? ` · ${formatHijri(date)}` : ''}
              </T>
            ) : null}
          </View>
          <ArchFrame width={64} height={84} seed={0} />
        </Row>
        <View style={{ gap: 6, marginTop: 14 }}>
          <Progress value={done / total} track="rgba(255,255,255,0.15)" />
          <T variant="caption" color={colors.onPrimaryMuted}>
            أنجزتم {ar(done)} من {ar(total)} مهمة
          </T>
        </View>
      </Pressable>

      <View style={{ gap: 10 }}>
        <SearchBar value={q} onChangeText={setQ} placeholder="ابحثوا: قاعات، مصورة، دي جي، زهور…" />
        {matches.length ? (
          <Row style={{ flexWrap: 'wrap' }}>
            {matches.map((c) => (
              <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} style={styles.match}>
                <Ionicons name={c.icon} size={14} color={colors.primary} />
                <T variant="label" style={{ fontSize: 13 }}>
                  {c.name}
                </T>
              </Pressable>
            ))}
          </Row>
        ) : q.trim() ? (
          <T variant="caption" color={colors.textMuted}>
            لا يوجد قسم بهذا الاسم
          </T>
        ) : null}
      </View>

      {/* Category circles */}
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        {QUICK.map((id) => {
          const c = categoryById(id)!;
          const on = quick === id;
          return (
            <Pressable
              key={id}
              onPress={() => {
                setQuick(id);
                router.push(`/category/${id}`);
              }}
              style={{ alignItems: 'center', gap: 6, width: 64 }}
              accessibilityRole="button"
              accessibilityLabel={c.name}
            >
              <View style={[styles.circle, on && styles.circleOn]}>
                <Ionicons name={c.icon} size={24} color={on ? '#FAF6EE' : colors.primary} />
              </View>
              <T variant="caption" center numberOfLines={1} style={{ fontSize: 12, fontFamily: on ? fonts.semibold : fonts.regular }}>
                {c.name}
              </T>
            </Pressable>
          );
        })}
      </Row>

      {/* Top rated */}
      <View style={{ gap: 12 }}>
        <SectionHeader title={`الأعلى تقييمًا في ${city.name}`} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14, paddingEnd: 4 }} style={{ marginHorizontal: -20, paddingHorizontal: 20 }}>
          {topRated.map((v) => {
            const { rating, count } = ratingFor(v.id);
            const cat = categoryById(v.categoryId);
            return (
              <Pressable key={v.id} onPress={() => router.push(`/vendor/${v.id}`)} style={{ width: 200, gap: 8 }} accessibilityRole="button">
                <Photo seed={v.media[0].seed} uri={v.media[0].uri} icon={cat?.icon} arch rounded={18} style={{ width: 200, height: 240 }} />
                <View style={{ gap: 2, paddingHorizontal: 2 }}>
                  <T variant="heading" numberOfLines={1} style={{ fontSize: 16 }}>
                    {v.name}
                  </T>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <T variant="caption" color={colors.textMuted}>
                      {cat?.name}
                    </T>
                    <Rating value={rating} count={count} size={12.5} />
                  </Row>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Category tiles */}
      <View style={{ gap: 12 }}>
        <SectionHeader title="كل ما يحتاجه فرحكم" />
        <View style={styles.grid}>
          {TILES.map((id, i) => {
            const c = categoryById(id)!;
            return (
              <Pressable key={id} onPress={() => router.push(`/category/${id}`)} style={({ pressed }) => [styles.tile, pressed && { opacity: 0.9 }]} accessibilityRole="button">
                <Photo seed={i + 2} icon={c.icon} rounded={0} style={StyleSheet.absoluteFill} />
                <LinearGradient colors={['rgba(15,59,48,0)', 'rgba(15,59,48,0.85)']} style={StyleSheet.absoluteFill} />
                <T variant="label" color="#fff" weight="semibold" style={{ fontSize: 15 }}>
                  {c.name}
                </T>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  cityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 12,
    height: 38,
    borderRadius: radius.pill,
  },
  bell: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellDot: { position: 'absolute', top: 8, end: 9, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.rose, borderWidth: 1.5, borderColor: '#fff' },
  countdown: { backgroundColor: colors.primary, borderRadius: radius.xxl, padding: 20, overflow: 'hidden', ...shadow },
  match: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  circle: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleOn: { backgroundColor: colors.primary, borderColor: colors.gold, borderWidth: 2.5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.8%', height: 118, borderRadius: radius.lg, overflow: 'hidden', padding: 14, justifyContent: 'flex-end' },
});
