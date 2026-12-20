import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VendorCard } from '../../components/VendorCard';
import { Pearl } from '../../components/Pearl';
import { honorYear } from '../../lib/honors';
import { Checkbox, Chip, Empty, Header, Row, T } from '../../components/ui';
import { Grid } from '../../components/web/Grid';
import { Select } from '../../components/web/Select';
import { SiteFooter, Wrap } from '../../components/web/Site';
import { useWide } from '../../lib/layout';
import { categoryById } from '../../data/categories';
import { DISTANCE_OPTIONS, cityById, citiesIn, currencyOfCity } from '../../data/regions';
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
  const params = useLocalSearchParams<{ id: string; city?: string; km?: string }>();
  const id = params.id;
  const cat = categoryById(id);
  const { region, ratingFor, honorsFor, city: current } = useStore();
  const wide = useWide();
  const defaultCity =
    params.city && cityById(params.city)?.region === region
      ? params.city
      : current.id;
  const [cityId, setCityId] = useState(defaultCity);
  const [pickCity, setPickCity] = useState(false);
  // Follow the city picked at the top of the page.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setCityId(current.id);
  }, [current.id]);
  const [km, setKm] = useState<number>(Number(params.km) || 25);
  const [sort, setSort] = useState<Sort>('rating');
  const [womenOnly, setWomenOnly] = useState(false);
  const [honoredOnly, setHonoredOnly] = useState(false);
  const city = cityById(cityId)!;

  const results = useMemo(() => {
    return VENDORS.filter((v) => v.categoryId === id && (!womenOnly || v.womenOnlyStaff) && (!honoredOnly || honorsFor(v.id).includes(honorYear())))
      .map((v) => ({ v, d: distanceKm(city.center, v.location) }))
      .filter(({ v, d }) => d <= km || (v.travelKm !== undefined && d <= v.travelKm))
      .sort((a, b) => {
        if (sort === 'nearest') return a.d - b.d;
        if (sort === 'price') return a.v.priceFrom - b.v.priceFrom;
        return ratingFor(b.v.id).rating - ratingFor(a.v.id).rating;
      });
  }, [id, city, km, sort, womenOnly, honoredOnly, ratingFor, honorsFor]);

  if (!cat) return <Empty icon="alert-circle" title={t('القسم غير موجود')} />;

  if (wide) {
    const sorts: [Sort, string][] = [
      ['rating', t('الأعلى تقييمًا')],
      ['nearest', t('الأقرب')],
      ['price', t('الأقل سعرًا')],
    ];
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
        <Wrap style={{ paddingTop: 28 }}>
          <Row gap={6}>
            <Pressable onPress={() => router.push('/')} accessibilityRole="link">
              <T variant="caption" color={colors.textMuted} style={{ fontSize: 13.5 }}>
                {t('الرئيسية')}
              </T>
            </Pressable>
            <T variant="caption" color={colors.textMuted} style={{ fontSize: 13.5 }}>
              / {t(cat.name)}
            </T>
          </Row>
          <View style={{ marginTop: 8, gap: 4 }}>
            <T style={{ fontFamily: fonts.display, fontSize: 42, lineHeight: 56 }}>{t('{0} في {1}', { 0: t(cat.name), 1: t(city.name) })}</T>
            <T color={colors.textMuted} style={{ fontSize: 15 }}>
              {t('{0} مقدمي خدمة ضمن {1} كم من {2}', { 0: ar(results.length), 1: ar(km), 2: t(city.name) })}
            </T>
          </View>
        </Wrap>
        <Wrap style={{ flexDirection: 'row', gap: 32, paddingTop: 26, alignItems: 'flex-start' }}>
          <View style={styles.side}>
            <T variant="label" weight="bold">
              {t('المدينة والمسافة')}
            </T>
            <Select label={t('المدينة')} value={cityId} onChange={setCityId} options={citiesIn(region).map((c) => ({ value: c.id, label: t(c.name) }))} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {DISTANCE_OPTIONS.map((d) => (
                <Pressable key={d} onPress={() => setKm(d)} accessibilityRole="button" accessibilityState={{ selected: km === d }} style={[styles.km, { height: 50 }, km === d && styles.kmOn]}>
                  <T style={{ fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 }} color={km === d ? '#fff' : colors.text}>
                    {ar(d)}
                  </T>
                  <T variant="caption" color={km === d ? colors.goldLight : colors.textMuted} style={{ fontSize: 10.5, lineHeight: 14 }}>
                    {t('كم')}
                  </T>
                </Pressable>
              ))}
            </View>
            <View style={styles.divider} />
            <T variant="label" weight="bold">
              {t('ترتيب حسب')}
            </T>
            <View style={{ gap: 8 }}>
              {sorts.map(([k, label]) => (
                <Checkbox key={k} checked={sort === k} onPress={() => setSort(k)} label={label} />
              ))}
            </View>
            <View style={styles.divider} />
            <T variant="label" weight="bold">
              {t('الطاقم')}
            </T>
            <Checkbox checked={womenOnly} onPress={() => setWomenOnly((x) => !x)} label={t('إدارة وطاقم نسائي فقط')} />
            <View style={styles.divider} />
            <Row gap={8}>
              <Pearl size={18} />
              <T variant="label" weight="bold">
                {t('الدانة {0}', { 0: ar(honorYear()) })}
              </T>
            </Row>
            <Checkbox checked={honoredOnly} onPress={() => setHonoredOnly((x) => !x)} label={t('الحاصلون على الدانة فقط')} />
            <View style={styles.divider} />
            <T variant="caption" color={colors.textMuted} style={{ fontSize: 13, lineHeight: 21 }}>
              {cat.mobile
                ? t('يظهر أيضًا مقدمو الخدمة الذين يتنقلون إلى مدينتكم من مدن قريبة.')
                : t('تظهر الأماكن الواقعة ضمن المسافة التي اخترتموها.')}
            </T>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            {results.length ? (
              <Grid cols={3} gap={22} min={250}>
                {results.map(({ v, d }) => (
                  <VendorCard key={v.id} vendor={v} distance={d} currency={currencyOfCity(v.cityId)} />
                ))}
              </Grid>
            ) : (
              <View style={[styles.filter, { paddingVertical: 40 }]}>
                <Empty icon="search" title={t('لا يوجد مقدمو خدمة ضمن هذه المسافة')} body={t('جرّبوا مسافة أكبر أو مدينة أخرى. نضيف مقدمي خدمات جدد كل أسبوع.')} />
              </View>
            )}
          </View>
        </Wrap>
        <View style={{ flex: 1 }} />
        <SiteFooter />
      </ScrollView>
    );
  }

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
              <Chip label={t('إدارة وطاقم نسائي')} icon="woman" selected={womenOnly} onPress={() => setWomenOnly((x) => !x)} />
              <Chip label={t('الدانة {0}', { 0: ar(honorYear()) })} icon="ellipse" selected={honoredOnly} onPress={() => setHonoredOnly((x) => !x)} />
            </ScrollView>
          </View>
        }
        renderItem={({ item }) => <VendorCard vendor={item.v} distance={item.d} currency={currencyOfCity(item.v.cityId)} />}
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
  side: { width: 290, backgroundColor: colors.surface, borderRadius: 22, borderWidth: 1, borderColor: colors.border, padding: 22, gap: 14 },
  km: { flex: 1, height: 56, borderRadius: 12, backgroundColor: colors.bg, borderWidth: 1, borderColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' },
  kmOn: { backgroundColor: colors.primary, borderColor: colors.primary },
});
