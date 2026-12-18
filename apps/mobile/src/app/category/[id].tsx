import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VendorCard } from '../../components/VendorCard';
import { Chip, Empty, Header, Row, T } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { DISTANCE_OPTIONS, cityById, citiesIn, regionById } from '../../data/regions';
import { VENDORS } from '../../data/vendors';
import { ar, formatKm } from '../../lib/format';
import { distanceKm } from '../../lib/geo';
import { useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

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
  const [km, setKm] = useState<number>(25);
  const [sort, setSort] = useState<Sort>('rating');
  const [womenOnly, setWomenOnly] = useState(false);

  const results = useMemo(() => {
    const city = cityById(cityId)!;
    return VENDORS.filter((v) => v.categoryId === id && (!womenOnly || v.womenOnlyStaff))
      .map((v) => ({ v, d: distanceKm(city.center, v.location) }))
      .filter(({ v, d }) => d <= km || (v.travelKm !== undefined && d <= v.travelKm))
      .sort((a, b) => {
        if (sort === 'nearest') return a.d - b.d;
        if (sort === 'price') return a.v.priceFrom - b.v.priceFrom;
        return ratingFor(b.v.id).rating - ratingFor(a.v.id).rating;
      });
  }, [id, cityId, km, sort, womenOnly, ratingFor]);

  if (!cat) return <Empty icon="alert-circle" title="القسم غير موجود" />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <Header title={cat.name} onBack={() => router.back()} />
      <FlatList
        data={results}
        keyExtractor={(x) => x.v.id}
        contentContainerStyle={{ padding: space.lg, gap: space.md, paddingBottom: 48 }}
        ListHeaderComponent={
          <View style={{ gap: space.md, marginBottom: space.sm }}>
            <View style={{ gap: space.xs }}>
              <T variant="label" color={colors.textMuted}>
                المدينة
              </T>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
                {citiesIn(region).map((c) => (
                  <Chip key={c.id} label={c.name} icon="location" selected={c.id === cityId} onPress={() => setCityId(c.id)} />
                ))}
              </ScrollView>
            </View>
            <View style={{ gap: space.xs }}>
              <T variant="label" color={colors.textMuted}>
                المسافة من وسط {cityById(cityId)?.name}
              </T>
              <Row style={{ flexWrap: 'wrap' }}>
                {DISTANCE_OPTIONS.map((d) => (
                  <Chip key={d} label={`ضمن ${formatKm(d)}`} selected={km === d} onPress={() => setKm(d)} />
                ))}
              </Row>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
              <Chip label="الأعلى تقييمًا" icon="star" selected={sort === 'rating'} onPress={() => setSort('rating')} />
              <Chip label="الأقرب" icon="navigate" selected={sort === 'nearest'} onPress={() => setSort('nearest')} />
              <Chip label="الأقل سعرًا" icon="pricetag" selected={sort === 'price'} onPress={() => setSort('price')} />
              <Chip label="طاقم نسائي" icon="woman" selected={womenOnly} onPress={() => setWomenOnly((x) => !x)} />
            </ScrollView>
            <T variant="caption" color={colors.textMuted}>
              {ar(results.length)} من مقدمي الخدمة
            </T>
          </View>
        }
        renderItem={({ item }) => <VendorCard vendor={item.v} distance={item.d} currency={reg.currency} />}
        ListEmptyComponent={
          <Empty icon="search" title="لا يوجد مقدمو خدمة ضمن هذه المسافة" body="جرّبوا مسافة أكبر أو مدينة أخرى. نضيف مقدمي خدمات جدد كل أسبوع." />
        }
      />
    </SafeAreaView>
  );
}
