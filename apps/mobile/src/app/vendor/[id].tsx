import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReviewItem } from '../../components/ReviewItem';
import { Badge, Button, Card, Checkbox, Cover, Empty, Row, Stars, T } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { cityById, regionById } from '../../data/regions';
import { ar, formatPrice, formatRating } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, space } from '../../theme';

type Tab = 'work' | 'couples' | 'reviews' | 'packages';

const TABS: { id: Tab; label: string }[] = [
  { id: 'work', label: 'الأعمال' },
  { id: 'couples', label: 'صور العرسان' },
  { id: 'reviews', label: 'التقييمات' },
  { id: 'packages', label: 'الباقات' },
];

export default function VendorPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const vendor = store.getVendor(id);
  const { width } = useWindowDimensions();
  const galleryW = Math.min(width, 520);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<Tab>('work');
  const [requested, setRequested] = useState(false);
  const [consent, setConsent] = useState(false);

  if (!vendor) return <Empty icon="alert-circle" title="مقدم الخدمة غير موجود" />;

  const cat = categoryById(vendor.categoryId);
  const city = cityById(vendor.cityId);
  const currency = city ? regionById(city.region).currency : '';
  const { rating, count } = store.ratingFor(vendor.id);
  const reviews = store.reviewsFor(vendor.id);
  const saved = store.favorites.includes(vendor.id);
  const isCouple = store.session?.kind === 'couple';
  const myReview = store.myReviewFor(vendor.id);
  // Pending photos are only visible to the couple who uploaded them (on this device).
  const couplePhotos = store.couplePhotos.filter((p) => p.vendorId === vendor.id && (p.status === 'approved' || isCouple));

  const uploadCouplePhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) {
      store.addCouplePhoto(vendor.id, res.assets[0].uri);
      setConsent(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Swipeable photo and video gallery */}
        <View style={{ width: galleryW, alignSelf: 'center' }}>
          <FlatList
            data={vendor.media}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            keyExtractor={(m) => m.id}
            onMomentumScrollEnd={(e) => setIndex(Math.round(Math.abs(e.nativeEvent.contentOffset.x) / galleryW))}
            onScroll={(e) => setIndex(Math.round(Math.abs(e.nativeEvent.contentOffset.x) / galleryW))}
            scrollEventThrottle={64}
            renderItem={({ item }) => (
              <Cover tone={item.tone} uri={item.uri} icon={cat?.icon} video={item.kind === 'video'} rounded={0} style={{ width: galleryW, height: 280 }} />
            )}
          />
          <View style={styles.dots}>
            {vendor.media.map((m, i) => (
              <View key={m.id} style={[styles.dot, i === index && styles.dotActive]} />
            ))}
          </View>
          <View style={styles.topBar}>
            <Pressable onPress={() => router.back()} style={styles.roundBtn} accessibilityLabel="رجوع">
              <Ionicons name="arrow-forward" size={20} color={colors.text} />
            </Pressable>
            <T variant="caption" color="#fff" style={styles.counter}>
              {ar(index + 1)} / {ar(vendor.media.length)}
            </T>
            {isCouple ? (
              <Pressable onPress={() => store.toggleFavorite(vendor.id)} style={styles.roundBtn} accessibilityLabel="حفظ في المفضلة">
                <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.burgundy : colors.text} />
              </Pressable>
            ) : (
              <View style={{ width: 38 }} />
            )}
          </View>
        </View>

        <View style={{ padding: space.lg, gap: space.sm }}>
          <Row gap={space.sm} style={{ flexWrap: 'wrap' }}>
            <Badge label={cat?.name ?? ''} icon={cat?.icon} />
            <Badge label={city?.name ?? ''} icon="location" tone="grey" />
            {vendor.womenOnlyStaff ? <Badge label="طاقم نسائي" icon="woman" tone="red" /> : null}
          </Row>
          <T variant="title">{vendor.name}</T>
          <Row gap={6}>
            <Stars value={rating} size={16} />
            <T variant="label" style={{ fontFamily: fonts.semibold }}>
              {formatRating(rating)}
            </T>
            <T variant="caption" color={colors.textMuted}>
              ({ar(count)} تقييم)
            </T>
          </Row>
          <T color={colors.textMuted}>{vendor.short}</T>
          <T variant="label" color={colors.gold}>
            يبدأ من {formatPrice(vendor.priceFrom, currency)}
          </T>
          {vendor.travelKm ? (
            <T variant="caption" color={colors.textMuted}>
              يخدم حتى مسافة {ar(vendor.travelKm)} كم من {city?.name}
            </T>
          ) : null}
          <T style={{ marginTop: space.sm }}>{vendor.about}</T>
        </View>

        {/* Tabs */}
        <View style={styles.tabs}>
          {TABS.map((t) => (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={[styles.tab, tab === t.id && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: tab === t.id }}>
              <T variant="label" color={tab === t.id ? colors.primary : colors.textMuted} style={tab === t.id ? { fontFamily: fonts.semibold } : undefined}>
                {t.label}
              </T>
            </Pressable>
          ))}
        </View>

        <View style={{ padding: space.lg, gap: space.md }}>
          {tab === 'work' ? (
            <View style={styles.grid}>
              {vendor.media.map((m) => (
                <Cover key={m.id} tone={m.tone} uri={m.uri} icon={cat?.icon} video={m.kind === 'video'} style={styles.thumb} />
              ))}
            </View>
          ) : null}

          {tab === 'couples' ? (
            <>
              <T color={colors.textMuted}>صور من أعمال {vendor.name} رفعها العرسان. نراجع كل صورة قبل نشرها.</T>
              {couplePhotos.length ? (
                <View style={styles.grid}>
                  {couplePhotos.map((p) => (
                    <View key={p.id} style={styles.thumb}>
                      <Image source={{ uri: p.uri }} style={[StyleSheet.absoluteFill, { borderRadius: radius.md }]} />
                      {p.status === 'pending' ? (
                        <View style={styles.pending}>
                          <T variant="caption" color="#fff">
                            قيد المراجعة
                          </T>
                        </View>
                      ) : null}
                    </View>
                  ))}
                </View>
              ) : (
                <Empty icon="images" title="لا توجد صور من العرسان بعد" />
              )}
              {isCouple ? (
                <Card>
                  <T variant="heading">أضيفوا صورة من فرحكم</T>
                  <Checkbox
                    checked={consent}
                    onPress={() => setConsent((c) => !c)}
                    label="أؤكد أن الصورة من مناسبتي، وأن كل من يظهر فيها، خاصة النساء، موافق على نشرها"
                  />
                  <Button title="اختيار صورة" icon="cloud-upload" kind="secondary" disabled={!consent} onPress={uploadCouplePhoto} />
                </Card>
              ) : null}
            </>
          ) : null}

          {tab === 'reviews' ? (
            <>
              {isCouple ? (
                <Button
                  title={myReview ? 'تعديل تقييمي' : 'قيّموا هذا المقدم'}
                  icon="star"
                  kind="secondary"
                  onPress={() => router.push(`/review/${vendor.id}`)}
                />
              ) : null}
              {reviews.map((r) => (
                <ReviewItem key={r.id} review={r} />
              ))}
            </>
          ) : null}

          {tab === 'packages' ? (
            vendor.packages.map((p) => (
              <Card key={p.name}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T variant="heading">{p.name}</T>
                  <T variant="label" color={colors.gold} style={{ fontFamily: fonts.semibold }}>
                    {formatPrice(p.price, currency)}
                  </T>
                </Row>
                <T color={colors.textMuted}>{p.details}</T>
              </Card>
            ))
          ) : null}
        </View>
      </ScrollView>

      {isCouple ? (
        <View style={styles.cta}>
          {requested ? (
            <Row gap={space.sm} style={{ justifyContent: 'center', flex: 1 }}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <T variant="label">أرسلنا طلبكم، وسيصلكم عرض السعر هنا</T>
            </Row>
          ) : (
            <Button title="اطلب عرض سعر" icon="chatbubbles" style={{ flex: 1 }} onPress={() => setRequested(true)} />
          )}
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  dots: { position: 'absolute', bottom: 12, alignSelf: 'center', flexDirection: 'row', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.5)' },
  dotActive: { backgroundColor: '#fff', width: 18 },
  topBar: { position: 'absolute', top: 12, start: 12, end: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.92)', alignItems: 'center', justifyContent: 'center' },
  counter: { backgroundColor: 'rgba(0,0,0,0.45)', paddingHorizontal: 10, paddingVertical: 2, borderRadius: radius.pill, overflow: 'hidden' },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.border, marginHorizontal: space.lg },
  tab: { flex: 1, alignItems: 'center', paddingVertical: space.md, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: colors.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  thumb: { width: '31.8%', aspectRatio: 1, borderRadius: radius.md, overflow: 'hidden' },
  pending: { position: 'absolute', bottom: 0, start: 0, end: 0, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', paddingVertical: 2 },
  cta: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    flexDirection: 'row',
    padding: space.lg,
    paddingBottom: space.xl,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
