import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Card, Cover, Row, Screen, Stars, T } from '../../components/ui';
import { CATEGORIES, GROUPS, categoriesInGroup } from '../../data/categories';
import { cityById, regionById } from '../../data/regions';
import { VENDORS } from '../../data/vendors';
import { ar, daysUntil, formatGregorian, formatHijri, formatRating } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, space } from '../../theme';

export default function Home() {
  const { session, wedding, region, ratingFor } = useStore();
  const [q, setQ] = useState('');
  const reg = regionById(region);
  const city = wedding ? cityById(wedding.cityId) : undefined;
  const name = session?.kind === 'couple' && session.name ? session.name : '';

  const matches = useMemo(() => {
    const s = q.trim();
    if (!s) return [];
    return CATEGORIES.filter((c) => c.name.includes(s));
  }, [q]);

  const topRated = useMemo(
    () =>
      VENDORS.filter((v) => cityById(v.cityId)?.region === region)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 6),
    [region],
  );

  const date = wedding?.date ? new Date(wedding.date) : null;

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <View>
          <T variant="caption" color={colors.textMuted}>
            {reg.greeting}
          </T>
          <T variant="title">{name ? `أهلًا ${name}` : 'أهلًا بكم'}</T>
        </View>
        <Pressable onPress={() => router.push('/account')} style={styles.cityPill} accessibilityLabel="تغيير الدولة والمدينة">
          <Ionicons name="location" size={14} color={colors.primary} />
          <T variant="label" color={colors.primary}>
            {city?.name ?? reg.name}
          </T>
        </Pressable>
      </Row>

      {date ? (
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ gap: 2 }}>
              <T variant="caption" color={colors.goldSoft}>
                باقي على الفرح
              </T>
              <T variant="display" color="#fff">
                {ar(daysUntil(date))} يومًا
              </T>
              <T variant="caption" color="rgba(255,255,255,0.8)">
                {formatGregorian(date)} · {formatHijri(date)}
              </T>
            </View>
            <Ionicons name="sparkles" size={40} color={colors.gold} />
          </Row>
        </Card>
      ) : null}

      <View style={styles.search}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="ابحثوا: قاعات، مصورة، دي جي، زهور…"
          placeholderTextColor={colors.textMuted}
          style={styles.searchInput}
        />
      </View>
      {matches.length ? (
        <Row style={{ flexWrap: 'wrap' }}>
          {matches.map((c) => (
            <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} style={styles.match}>
              <Ionicons name={c.icon} size={14} color={colors.primary} />
              <T variant="label">{c.name}</T>
            </Pressable>
          ))}
        </Row>
      ) : null}

      <View style={{ gap: space.sm }}>
        <T variant="heading">الأعلى تقييمًا في {reg.name}</T>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md }}>
          {topRated.map((v) => {
            const { rating } = ratingFor(v.id);
            const cat = CATEGORIES.find((c) => c.id === v.categoryId)!;
            return (
              <Pressable key={v.id} onPress={() => router.push(`/vendor/${v.id}`)} style={styles.featured}>
                <Cover tone={v.media[0].tone} icon={cat.icon} style={{ height: 110 }} />
                <T variant="label" numberOfLines={1} style={{ fontFamily: fonts.semibold }}>
                  {v.name}
                </T>
                <T variant="caption" color={colors.textMuted} numberOfLines={1}>
                  {cat.name}
                </T>
                <Row gap={4}>
                  <Stars value={rating} size={12} />
                  <T variant="caption">{formatRating(rating)}</T>
                </Row>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {GROUPS.map((g) => (
        <View key={g.id} style={{ gap: space.sm }}>
          <T variant="heading">{g.name}</T>
          <View style={styles.grid}>
            {categoriesInGroup(g.id).map((c) => (
              <Pressable
                key={c.id}
                onPress={() => router.push(`/category/${c.id}`)}
                style={({ pressed }) => [styles.tile, pressed && { opacity: 0.85 }]}
                accessibilityRole="button"
              >
                <Cover tone={c.tone} icon={c.icon} style={StyleSheet.absoluteFill} rounded={radius.lg} />
                <View style={styles.tileShade} />
                <T variant="label" color="#fff" style={{ fontFamily: fonts.semibold }}>
                  {c.name}
                </T>
              </Pressable>
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: space.md,
  },
  searchInput: { flex: 1, minHeight: 46, fontFamily: fonts.regular, fontSize: 15, color: colors.text, writingDirection: 'rtl' },
  match: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  featured: { width: 150, gap: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  tile: {
    width: '48.5%',
    height: 84,
    borderRadius: radius.lg,
    overflow: 'hidden',
    padding: space.md,
    justifyContent: 'flex-end',
  },
  tileShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.18)' },
});
