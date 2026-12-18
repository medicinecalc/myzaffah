import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Pressable, Share, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReviewItem } from '../../components/ReviewItem';
import { Button, Card, Checkbox, Empty, Photo, Progress, Row, Stars, T, Tag } from '../../components/ui';
import type { MediaItem } from '../../data/vendors';
import { categoryById } from '../../data/categories';
import { cityById, regionById } from '../../data/regions';
import { ar, formatPrice, formatRating } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius } from '../../theme';

type Tab = 'work' | 'couples' | 'reviews' | 'packages';

const TABS: { id: Tab; label: string }[] = [
  { id: 'work', label: 'الأعمال' },
  { id: 'couples', label: 'صور العرسان' },
  { id: 'reviews', label: 'التقييمات' },
  { id: 'packages', label: 'الباقات' },
];

/** Share of 5, 4, 3, 2 and 1 star reviews, estimated from the average until the API sends real counts. */
function distribution(r: number): number[] {
  const five = Math.min(0.92, Math.max(0.2, (r - 3.6) * 0.7));
  const four = (1 - five) * 0.68;
  const three = (1 - five - four) * 0.6;
  const two = (1 - five - four - three) * 0.6;
  return [five, four, three, two, 1 - five - four - three - two];
}

export default function VendorPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const vendor = store.getVendor(id);
  const { width } = useWindowDimensions();
  const pageW = Math.min(width, 520);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<Tab>('work');
  const [consent, setConsent] = useState(false);

  if (!vendor) return <Empty icon="alert-circle" title="مقدم الخدمة غير موجود" />;

  const cat = categoryById(vendor.categoryId);
  const city = cityById(vendor.cityId);
  const currency = city ? regionById(city.region).currency : '';
  const { rating, count } = store.ratingFor(vendor.id);
  const reviews = store.reviewsFor(vendor.id);
  const saved = store.favorites.includes(vendor.id);
  const isCouple = store.session?.kind === 'couple';
  const requested = store.quoteRequests.includes(vendor.id);
  const myReview = store.myReviewFor(vendor.id);
  // Pending photos are only visible to the couple who uploaded them (on this device).
  const couplePhotos = store.couplePhotos.filter((p) => p.vendorId === vendor.id && (p.status === 'approved' || isCouple));
  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/home'));

  const uploadCouplePhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) {
      store.addCouplePhoto(vendor.id, res.assets[0].uri);
      setConsent(false);
    }
  };

  const gap = 8;
  const inner = pageW - 40;
  const cell = (inner - gap * 2) / 3;
  const thumb = (m: MediaItem, size: number) => (
    <Photo key={m.id} uri={m.uri} seed={m.seed} icon={cat?.icon} video={m.kind === 'video'} rounded={12} style={{ width: size, height: size }} />
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <FlatList
        data={[0]}
        keyExtractor={() => 'page'}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        renderItem={() => (
          <View style={{ width: pageW, alignSelf: 'center' }}>
            {/* Swipeable photo and video gallery */}
            <View>
              <FlatList
                data={vendor.media}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                keyExtractor={(m) => m.id}
                onScroll={(e) => setIndex(Math.round(Math.abs(e.nativeEvent.contentOffset.x) / pageW))}
                scrollEventThrottle={64}
                renderItem={({ item }) => (
                  <Photo uri={item.uri} seed={item.seed} icon={cat?.icon} video={item.kind === 'video'} rounded={0} style={{ width: pageW, height: 380 }} />
                )}
              />
              <View style={styles.topBar}>
                <Pressable onPress={goBack} style={styles.roundBtn} accessibilityLabel="رجوع">
                  <Ionicons name="arrow-forward" size={20} color={colors.text} />
                </Pressable>
                <Row gap={8}>
                  <Pressable
                    onPress={() => Share.share({ message: `${vendor.name} على myzaffah` }).catch(() => {})}
                    style={styles.roundBtn}
                    accessibilityLabel="مشاركة"
                  >
                    <Ionicons name="share-outline" size={19} color={colors.text} />
                  </Pressable>
                  {isCouple ? (
                    <Pressable onPress={() => store.toggleFavorite(vendor.id)} style={styles.roundBtn} accessibilityLabel="حفظ في المفضلة">
                      <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.rose : colors.text} />
                    </Pressable>
                  ) : null}
                </Row>
              </View>
              <View style={styles.counter}>
                <T variant="caption" color="#fff" style={{ fontSize: 12 }}>
                  {ar(index + 1)} / {ar(vendor.media.length)} · اسحبوا للمزيد
                </T>
              </View>
            </View>

            <View style={styles.sheet}>
              <Row gap={6} style={{ flexWrap: 'wrap' }}>
                <Tag label={cat?.name ?? ''} icon={cat?.icon} />
                {vendor.womenOnlyStaff ? <Tag label="طاقم نسائي" icon="woman-outline" tone="pink" /> : null}
                <Tag label="موثّق" icon="shield-checkmark-outline" tone="gold" />
              </Row>
              <T variant="display">{vendor.name}</T>
              <Row gap={8}>
                <Stars value={rating} size={16} />
                <T variant="label" weight="bold">
                  {formatRating(rating)}
                </T>
                <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
                  ({ar(count)} تقييم) · {city?.name}
                </T>
              </Row>
              <T color={colors.body}>{vendor.about}</T>

              <Row gap={10} style={{ marginTop: 4 }}>
                <Fact label="يبدأ من" value={formatPrice(vendor.priceFrom, currency)} />
                <Fact label="يخدم حتى" value={vendor.travelKm ? `${ar(vendor.travelKm)} كم` : 'في موقعه'} />
                <Fact label="متوسط الرد" value="ساعتان" />
              </Row>

              {/* Tabs */}
              <View style={styles.tabs}>
                {TABS.map((t) => {
                  const on = tab === t.id;
                  return (
                    <Pressable key={t.id} onPress={() => setTab(t.id)} style={[styles.tab, on && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
                      <T variant="label" color={on ? colors.primary : colors.textMuted} style={{ fontSize: 14, fontFamily: on ? fonts.semibold : fonts.medium }}>
                        {t.label}
                      </T>
                    </Pressable>
                  );
                })}
              </View>

              {tab === 'work' ? (
                <View style={{ gap }}>
                  <Row gap={gap} style={{ alignItems: 'flex-start' }}>
                    {vendor.media[0] ? thumb(vendor.media[0], cell * 2 + gap) : null}
                    <View style={{ gap }}>{vendor.media.slice(1, 3).map((m) => thumb(m, cell))}</View>
                  </Row>
                  <Row gap={gap} style={{ flexWrap: 'wrap' }}>
                    {vendor.media.slice(3).map((m) => thumb(m, cell))}
                  </Row>
                </View>
              ) : null}

              {tab === 'couples' ? (
                <View style={{ gap: 14 }}>
                  <T color={colors.textMuted} style={{ fontSize: 14 }}>
                    صور من أعمال {vendor.name} رفعها العرسان. نراجع كل صورة قبل نشرها.
                  </T>
                  {couplePhotos.length ? (
                    <Row gap={gap} style={{ flexWrap: 'wrap' }}>
                      {couplePhotos.map((p) => (
                        <View key={p.id} style={{ width: cell, height: cell, borderRadius: 12, overflow: 'hidden' }}>
                          <Image source={{ uri: p.uri }} style={StyleSheet.absoluteFill} />
                          {p.status === 'pending' ? (
                            <View style={styles.pending}>
                              <T variant="caption" color="#fff" style={{ fontSize: 11 }}>
                                قيد المراجعة
                              </T>
                            </View>
                          ) : null}
                        </View>
                      ))}
                    </Row>
                  ) : (
                    <Empty icon="images-outline" title="لا توجد صور من العرسان بعد" body="كونوا أول من يشارك صورة من فرحه." />
                  )}
                  {isCouple ? (
                    <View style={{ gap: 12 }}>
                      <Checkbox
                        checked={consent}
                        onPress={() => setConsent((c) => !c)}
                        label="أؤكد أن الصورة من مناسبتي، وأن كل من يظهر فيها، خاصة النساء، موافق على نشرها"
                      />
                      <Button title="أضيفوا صورة من فرحكم" icon="cloud-upload-outline" kind="dashed" disabled={!consent} onPress={uploadCouplePhoto} />
                    </View>
                  ) : null}
                </View>
              ) : null}

              {tab === 'reviews' ? (
                <View style={{ gap: 14 }}>
                  <Card style={{ flexDirection: 'row', gap: 18, alignItems: 'center' }}>
                    <View style={{ alignItems: 'center', gap: 2 }}>
                      <T style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 56 }}>{formatRating(rating)}</T>
                      <Stars value={rating} size={12} />
                      <T variant="caption" color={colors.textMuted}>
                        {ar(count)} تقييم
                      </T>
                    </View>
                    <View style={{ flex: 1, gap: 5 }}>
                      {distribution(rating).map((share, i) => (
                        <Row key={i} gap={8}>
                          <T variant="caption" style={{ width: 10 }}>
                            {ar(5 - i)}
                          </T>
                          <View style={{ flex: 1 }}>
                            <Progress value={share} />
                          </View>
                        </Row>
                      ))}
                    </View>
                  </Card>
                  {isCouple ? (
                    <Button title={myReview ? 'تعديل تقييمي' : 'قيّموا هذا المقدم'} icon="star-outline" kind="outline" onPress={() => router.push(`/review/${vendor.id}`)} />
                  ) : null}
                  {reviews.map((r) => (
                    <ReviewItem key={r.id} review={r} />
                  ))}
                </View>
              ) : null}

              {tab === 'packages' ? (
                <View style={{ gap: 12 }}>
                  {vendor.packages.map((p, i) => {
                    const gold = i === vendor.packages.length - 1 && vendor.packages.length > 1;
                    return (
                      <Card key={p.name} style={gold ? { borderColor: colors.gold, borderWidth: 1.5, backgroundColor: '#FFFDF8' } : undefined}>
                        <Row style={{ justifyContent: 'space-between' }}>
                          <Row gap={8}>
                            <T variant="heading">{p.name}</T>
                            {gold ? <Tag label="الأكثر طلبًا" tone="gold" /> : null}
                          </Row>
                        </Row>
                        <T style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 34 }} color={colors.goldText}>
                          {formatPrice(p.price, currency)}
                        </T>
                        <T color={colors.textMuted} style={{ fontSize: 14 }}>
                          {p.details}
                        </T>
                      </Card>
                    );
                  })}
                </View>
              ) : null}
            </View>
          </View>
        )}
      />

      {isCouple ? (
        <View style={styles.cta}>
          <View>
            <T variant="caption" color={colors.textMuted}>
              يبدأ من
            </T>
            <T style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 28 }}>{formatPrice(vendor.priceFrom, currency)}</T>
          </View>
          <Button
            title={requested ? 'تم إرسال الطلب' : 'اطلبوا عرض سعر'}
            icon={requested ? 'checkmark-circle' : undefined}
            style={{ flex: 1 }}
            disabled={requested}
            onPress={() => {
              store.requestQuote(vendor.id);
              router.push(`/chat/${vendor.id}`);
            }}
          />
          <Pressable onPress={() => router.push(`/chat/${vendor.id}`)} style={styles.chatBtn} accessibilityLabel="محادثة">
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
          </Pressable>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <T variant="caption" color={colors.textMuted} style={{ fontSize: 11.5 }}>
        {label}
      </T>
      <T variant="label" weight="semibold" numberOfLines={1} style={{ fontSize: 13.5 }}>
        {value}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { position: 'absolute', top: 14, start: 16, end: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  roundBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.94)', alignItems: 'center', justifyContent: 'center' },
  counter: { position: 'absolute', bottom: 42, start: 16, backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 12, paddingVertical: 3, borderRadius: radius.pill },
  sheet: { marginTop: -28, backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingTop: 24, gap: 12 },
  fact: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 12, gap: 2 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: colors.borderStrong, marginTop: 8, marginBottom: 4 },
  tab: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2.5, borderBottomColor: 'transparent', marginBottom: -1 },
  tabActive: { borderBottomColor: colors.gold },
  pending: { position: 'absolute', bottom: 0, start: 0, end: 0, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', paddingVertical: 2 },
  cta: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 22,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  chatBtn: { width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});

