import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VendorCard } from '../../components/VendorCard';
import { Chip, Empty, Header, Row, T } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { DISTANCE_OPTIONS, cityById, citiesIn, regionById } from '../../data/regions';
import { VENDORS } from '../../data/vendors';
import { ar } from '../../lib/format';
import { distanceKm } from '../../lib/geo';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow, space } from '../../theme';

type Sort = 'rating' | 'nearest' | 'price';

/**
 * One category's listing page (for example DJs or florists).
 * Couples pick a city, then a distance in km from that city's centre.
 * Fixed places (halls, shops) match by their own location; vendors who travel
 * (DJs, photographers, transport) also match when their travel distance reaches the city.
 */
export default function CategoryListing() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const cat = categoryById(id);
  const { region, wedding, ratingFor } = useStore();
  const reg = regionById(region);
  const defaultCity = wedding && cityById(wedding.cityId)?.region === region ? wedding.cityId : citiesIn(region)[0].id;
  const [cityId, setCityId] = useState(defaultCity);
  const [pickCity, setPickCity] = useState(false);
  const [km, setKm] = useState<number>(25);
  const [sort, setSort] = useState<Sort>('rating');
  const [womenOnly, setWomenOnly] = useState(false);
  const city = cityById(cityId)!;

  const results = useMemo(() => {
    return VENDORS.filter((v) => v.categoryId === id && (!womenOnly || v.womenOnlyStaff))
      .map((v) => ({ v, d: distanceKm(city.center, v.location) }))
      .filter(({ v, d }) => d <= km || (v.travelKm !== undefined && d <= v.travelKm))
      .sort((a, b) => {
        if (sort === 'nearest') return a.d - b.d;
        if (sort === 'price') return a.v.priceFrom - b.v.priceFrom;
        return ratingFor(b.v.id).rating - ratingFor(a.v.id).rating;
      });
  }, [id, city, km, sort, womenOnly, ratingFor]);

  if (!cat) return <Empty icon="alert-circle" title={t('القسم غير موجود')} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Header
        title={t(cat.name)}
        subtitle={t('{0} مقدمي خدمة ضمن {1} كم من {2}', { 0: ar(results.length), 1: ar(km), 2: t(city.name) })}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/home'))}
      />
      <FlatList
        data={results}
        keyExtractor={(x) => x.v.id}
        contentContainerStyle={{ paddingHorizontal: space.xl, paddingTop: space.sm, gap: 18, paddingBottom: 48 }}
        ListHeaderComponent={
          <View style={{ gap: 14, marginBottom: 4 }}>
            <View style={[styles.filter, shadow]}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T variant="label" color={colors.textMuted}>
                  {t('المدينة')}
                </T>
                <Pressable onPress={() => setPickCity((x) => !x)} style={styles.cityPill} accessibilityRole="button" accessibilityLabel={t('اختيار المدينة')}>
                  <Ionicons name="location" size={14} color={colors.gold} />
                  <T variant="label" weight="semibold" style={{ fontSize: 14 }}>
                    {t(city.name)}
                  </T>
                  <Ionicons name={pickCity ? 'chevron-up' : 'chevron-down'} size={14} color={colors.textMuted} />
                </Pressable>
              </Row>
              {pickCity ? (
                <Row style={{ flexWrap: 'wrap' }}>
                  {citiesIn(region).map((c) => (
                    <Chip
                      key={c.id}
                      label={t(c.name)}
                      selected={c.id === cityId}
                      onPress={() => {
                        setCityId(c.id);
                        setPickCity(false);
                      }}
                    />
                  ))}
                </Row>
              ) : null}
              <View style={styles.divider} />
              <T variant="label" color={colors.textMuted}>
                {t('المسافة من وسط {0}', { 0: t(city.name) })}
              </T>
              <Row gap={8}>
                {DISTANCE_OPTIONS.map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => setKm(d)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: km === d }}
                    style={[styles.km, km === d && styles.kmOn]}
                  >
                    <T style={{ fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 }} color={km === d ? '#fff' : colors.text}>
                      {ar(d)}
                    </T>
                    <T variant="caption" color={km === d ? colors.goldLight : colors.textMuted} style={{ fontSize: 11 }}>
                      {t('كم')}
                    </T>
                  </Pressable>
                ))}
              </Row>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              <Chip label={t('الأعلى تقييمًا')} icon="star" selected={sort === 'rating'} onPress={() => setSort('rating')} />
              <Chip label={t('الأقرب')} icon="navigate" selected={sort === 'nearest'} onPress={() => setSort('nearest')} />
              <Chip label={t('الأقل سعرًا')} icon="pricetag" selected={sort === 'price'} onPress={() => setSort('price')} />
              <Chip label={t('طاقم نسائي')} icon="woman" selected={womenOnly} onPress={() => setWomenOnly((x) => !x)} />
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => <VendorCard vendor={item.v} distance={item.d} currency={reg.currency} />}
        ListEmptyComponent={
          <Empty icon="search" title={t('لا يوجد مقدمو خدمة ضمن هذه المسافة')} body={t('جرّبوا مسافة أكبر أو مدينة أخرى. نضيف مقدمي خدمات جدد كل أسبوع.')} />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  filter: { backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 16, gap: 12 },
  cityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: radius.pill,
  },
  divider: { height: 1, backgroundColor: colors.border },
  km: { flex: 1, height: 56, borderRadius: 12, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  kmOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});
