import { backIcon, t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Image, Linking, Pressable, ScrollView, Share, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SiteFooter, Wrap } from '../../components/web/Site';
import { useWide } from '../../lib/layout';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReviewItem } from '../../components/ReviewItem';
import { Button, Card, Checkbox, Empty, Photo, Progress, Row, Stars, T, Tag } from '../../components/ui';
import { HonorBanner } from '../../components/Pearl';
import { VendorBadges } from '../../components/VendorBadges';
import { useQuoteRequest } from '../../components/QuoteRequestSheet';
import { usePrivacy } from '../../lib/privacy';
import type { MediaItem } from '../../data/vendors';
import { categoryById } from '../../data/categories';
import { cityById, regionById } from '../../data/regions';
import { ar, formatPrice, formatRating } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius } from '../../theme';

type Tab = 'work' | 'couples' | 'reviews' | 'packages' | 'policy';

const TABS: { id: Tab; label: string; short?: string }[] = [
  { id: 'work', label: 'الأعمال' },
  { id: 'couples', label: 'صور العرسان', short: 'من العرسان' },
  { id: 'reviews', label: 'التقييمات' },
  { id: 'packages', label: 'الباقات' },
  { id: 'policy', label: 'سياسة الإلغاء', short: 'الإلغاء' },
];

/** Share of 5, 4, 3, 2 and 1 star reviews, estimated from the average until the API sends real counts. */
function distribution(r: number): number[] {
  const five = Math.min(0.92, Math.max(0.2, (r - 3.6) * 0.7));
  const four = (1 - five) * 0.68;
  const three = (1 - five - four) * 0.6;
  const two = (1 - five - four - three) * 0.6;
  return [five, four, three, two, 1 - five - four - three - two];
}

function siteName(url: string): string {
  if (/youtu/.test(url)) return 'YouTube';
  if (/instagram/.test(url)) return 'Instagram';
  if (/vimeo/.test(url)) return 'Vimeo';
  if (/tiktok/.test(url)) return 'TikTok';
  return url.replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
}

function videoIcon(url: string): 'logo-youtube' | 'logo-instagram' | 'logo-vimeo' | 'logo-tiktok' | 'play-circle-outline' {
  if (/youtu/.test(url)) return 'logo-youtube';
  if (/instagram/.test(url)) return 'logo-instagram';
  if (/vimeo/.test(url)) return 'logo-vimeo';
  if (/tiktok/.test(url)) return 'logo-tiktok';
  return 'play-circle-outline';
}

function SignUpPrompt({ text }: { text: string }) {
  return (
    <Pressable onPress={() => router.push('/auth/couple-login')} style={styles.signup} accessibilityRole="button">
      <Ionicons name="lock-closed-outline" size={18} color={colors.royal} />
      <T style={{ flex: 1, fontSize: 13.5, lineHeight: 22 }} color={colors.body}>
        {text}
      </T>
      <T variant="label" color={colors.royal}>
        {t('إنشاء حساب')}
      </T>
    </Pressable>
  );
}

export default function VendorPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const privacy = usePrivacy();
  const vendor = store.getVendor(id);
  const { width } = useWindowDimensions();
  const wide = useWide();
  // On the desktop website the tab content sits in the main column beside the quote box.
  const pageW = wide ? Math.min(width, 1240) - 64 - 400 + 40 : Math.min(width, 520);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<Tab>('work');
  const [consent, setConsent] = useState(false);
  const quote = useQuoteRequest(vendor);

  if (!vendor) return <Empty icon="alert-circle" title={t('مقدم الخدمة غير موجود')} />;

  const cat = categoryById(vendor.categoryId);
  const city = cityById(vendor.cityId);
  const currency = city ? regionById(city.region).currency : 'SAR';
  const { rating, count } = store.ratingFor(vendor.id);
  const reviews = store.reviewsFor(vendor.id);
  const saved = store.favorites.includes(vendor.id);
  const isCouple = store.session?.kind === 'couple';
  const requested = store.quoteRequests.includes(vendor.id);
  const myReview = store.myReviewFor(vendor.id);
  // Pending photos are only visible to the couple who uploaded them (on this device).
  const couplePhotos = store.couplePhotos.filter((p) => p.vendorId === vendor.id && (p.status === 'approved' || isCouple));
  const fromPrice = vendor.priceOnRequest ? t('السعر عند الطلب') : formatPrice(vendor.priceFrom, currency);
  const booked = store.hasBooking(vendor.id);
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

  const tabBody = (
    <>
    {tab === 'work' ? (
      <View style={{ gap }}>
        <Row gap={gap} style={{ alignItems: 'flex-start' }}>
          {vendor.media[0] ? thumb(vendor.media[0], cell * 2 + gap) : null}
          <View style={{ gap }}>{vendor.media.slice(1, 3).map((m) => thumb(m, cell))}</View>
        </Row>
        <Row gap={gap} style={{ flexWrap: 'wrap' }}>
          {vendor.media.slice(3).map((m) => thumb(m, cell))}
        </Row>
        {vendor.videoLinks.length ? (
          <View style={{ gap: 8, marginTop: 10 }}>
            <T variant="heading" style={{ fontSize: 17 }}>
              {t('مقاطع الفيديو')}
            </T>
            {privacy.signedIn ? null : (
              <SignUpPrompt text={t('سجّلوا مجانًا لمشاهدة مقاطع الفيديو وروابط مقدم الخدمة.')} />
            )}
            {(privacy.signedIn ? vendor.videoLinks : []).map((url) => (
              <Pressable key={url} onPress={() => Linking.openURL(url).catch(() => {})} style={styles.videoLink} accessibilityRole="link">
                <Ionicons name={videoIcon(url)} size={22} color={colors.crimson} />
                <T variant="label" weight="semibold" style={{ flex: 1 }} numberOfLines={1}>
                  {t('شاهدوا على {0}', { 0: siteName(url) })}
                </T>
                <Ionicons name="open-outline" size={16} color={colors.textMuted} />
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    ) : null}

    {tab === 'policy' ? (
      <View style={{ gap: 12 }}>
        <Card style={{ gap: 10 }}>
          <Row gap={8}>
            <Ionicons name="document-text-outline" size={20} color={colors.royal} />
            <T variant="heading" style={{ fontSize: 17 }}>
              {t('سياسة الإلغاء والاسترجاع')}
            </T>
          </Row>
          <T color={colors.body} style={{ fontSize: 14.5, lineHeight: 26 }}>
            {privacy.vendorText(vendor.policy, vendor.id)}
          </T>
        </Card>
        <T variant="caption" color={colors.textMuted} style={{ fontSize: 13, lineHeight: 21 }}>
          {t('يضع كل مقدم خدمة سياسته بنفسه، وتوافقون عليها عند قبول عرض الحجز. إن حدثت مشكلة فتواصلوا معه أولًا، وإن لم تُحل نتدخل نحن.')}
        </T>
      </View>
    ) : null}

    {tab === 'couples' ? (
      <View style={{ gap: 14 }}>
        <T color={colors.textMuted} style={{ fontSize: 14 }}>
          {t('صور من أعمال {0} رفعها العرسان. نراجع كل صورة قبل نشرها.', { 0: vendor.name })}
        </T>
        {!privacy.signedIn ? (
          <SignUpPrompt text={t('صور العرسان تظهر لمن لديه حساب فقط، احترامًا لخصوصية من فيها.')} />
        ) : couplePhotos.length ? (
          <Row gap={gap} style={{ flexWrap: 'wrap' }}>
            {couplePhotos.map((p) => (
              <View key={p.id} style={{ width: cell, height: cell, borderRadius: 12, overflow: 'hidden' }}>
                <Image source={{ uri: p.uri }} style={StyleSheet.absoluteFill} />
                {p.status === 'pending' ? (
                  <View style={styles.pending}>
                    <T variant="caption" color="#fff" style={{ fontSize: 11 }}>
                      {t('قيد المراجعة')}
                    </T>
                  </View>
                ) : null}
              </View>
            ))}
          </Row>
        ) : (
          <Empty icon="images-outline" title={t('لا توجد صور من العرسان بعد')} body={t('كونوا أول من يشارك صورة من فرحه.')} />
        )}
        {isCouple ? (
          <View style={{ gap: 12 }}>
            <Checkbox
              checked={consent}
              onPress={() => setConsent((c) => !c)}
              label={t('أؤكد أن الصورة من مناسبتي، وأن كل من يظهر فيها، خاصة النساء، موافق على نشرها')}
            />
            <Button title={t('أضيفوا صورة من فرحكم')} icon="cloud-upload-outline" kind="dashed" disabled={!consent} onPress={uploadCouplePhoto} />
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
              {t('{0} تقييم', { 0: ar(count) })}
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
        {isCouple && booked ? (
          <Button title={myReview ? t('تعديل تقييمي') : t('قيّموا هذا المقدم')} icon="star-outline" kind="outline" onPress={() => router.push(`/review/${vendor.id}`)} />
        ) : (
          <Row gap={8} style={styles.note}>
            <Ionicons name="lock-closed-outline" size={16} color={colors.textMuted} />
            <T variant="caption" color={colors.textMuted} style={{ flex: 1, fontSize: 13, lineHeight: 21 }}>
              {t('يقيّم فقط من حجز عبر myzaffah، حتى تبقى التقييمات صادقة. التقييمات المستوردة من عملاء سابقين معلَّمة بوضوح.')}
            </T>
          </Row>
        )}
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
                  {gold ? <Tag label={t('الأكثر طلبًا')} tone="gold" /> : null}
                </Row>
              </Row>
              <T style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 34 }} color={colors.goldText}>
                {vendor.priceOnRequest ? t('عند الطلب') : formatPrice(p.price, currency)}
              </T>
              <T color={colors.textMuted} style={{ fontSize: 14 }}>
                {privacy.vendorText(p.details, vendor.id)}
              </T>
            </Card>
          );
        })}
      </View>
    ) : null}
    </>
  );

  const tabBar = (
    <View style={styles.tabs}>
      {TABS.map((tb) => {
        const on = tab === tb.id;
        return (
          <Pressable key={tb.id} onPress={() => setTab(tb.id)} style={[styles.tab, on && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            <T variant="label" color={on ? colors.primary : colors.textMuted} numberOfLines={1} style={{ fontSize: wide ? 14 : 13, fontFamily: on ? fonts.semibold : fonts.medium }}>
              {t(wide ? tb.label : (tb.short ?? tb.label))}
            </T>
          </Pressable>
        );
      })}
    </View>
  );

  if (wide) {
    const tiles = vendor.media.slice(1, 5);
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
        <Wrap style={{ paddingTop: 24 }}>
          <Row gap={6} style={{ marginBottom: 16 }}>
            <Pressable onPress={() => router.push('/')} accessibilityRole="link">
              <T variant="caption" color={colors.textMuted} style={{ fontSize: 13.5 }}>
                {t('الرئيسية')}
              </T>
            </Pressable>
            <T variant="caption" color={colors.textMuted} style={{ fontSize: 13.5 }}>
              /
            </T>
            <Pressable onPress={() => router.push(`/category/${vendor.categoryId}`)} accessibilityRole="link">
              <T variant="caption" color={colors.textMuted} style={{ fontSize: 13.5 }}>
                {t(cat?.name ?? '')}
              </T>
            </Pressable>
            <T variant="caption" color={colors.textMuted} style={{ fontSize: 13.5 }}>
              / {vendor.name}
            </T>
          </Row>
          <View style={styles.mosaic}>
            {vendor.media[0] ? (
              <Photo uri={vendor.media[0].uri} seed={vendor.media[0].seed} icon={cat?.icon} video={vendor.media[0].kind === 'video'} rounded={0} style={{ flex: 2 }} />
            ) : null}
            <View style={{ flex: 2, flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {tiles.map((m, i) => (
                <View key={m.id} style={{ width: '48.5%', height: 210 }}>
                  <Photo uri={m.uri} seed={m.seed} icon={cat?.icon} video={m.kind === 'video'} rounded={0} style={{ flex: 1 }} />
                  {i === tiles.length - 1 ? (
                    <Pressable onPress={() => setTab('work')} style={styles.allPhotos} accessibilityRole="button">
                      <T variant="label" weight="semibold" style={{ fontSize: 13.5 }}>
                        {t('كل الصور ({0})', { 0: ar(vendor.media.length) })}
                      </T>
                    </Pressable>
                  ) : null}
                </View>
              ))}
            </View>
          </View>
        </Wrap>
        <Wrap style={{ flexDirection: 'row', gap: 40, paddingTop: 32, alignItems: 'flex-start' }}>
          <View style={{ flex: 1, minWidth: 0, gap: 14 }}>
            <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ gap: 8, flex: 1 }}>
                <VendorBadges vendor={vendor} />
                <T style={{ fontFamily: fonts.display, fontSize: 44, lineHeight: 60 }}>{vendor.name}</T>
                <Row gap={8}>
                  {count ? <Stars value={rating} size={16} /> : null}
                  <T variant="label" weight="bold">
                    {count ? formatRating(rating) : t('جديد على myzaffah')}
                  </T>
                  <T variant="caption" color={colors.textMuted} style={{ fontSize: 14 }}>
                    {count ? t('({0} تقييم) · {1}', { 0: ar(count), 1: t(city?.name ?? '') }) : `· ${t(city?.name ?? '')}`}
                  </T>
                </Row>
              </View>
              <Row gap={10}>
                {isCouple ? (
                  <Pressable onPress={() => store.toggleFavorite(vendor.id)} style={styles.pillBtn} accessibilityRole="button">
                    <Ionicons name={saved ? 'heart' : 'heart-outline'} size={18} color={colors.rose} />
                    <T variant="label" weight="semibold" color={colors.rose}>
                      {saved ? t('محفوظ') : t('حفظ')}
                    </T>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={() => Share.share({ message: t('{0} على myzaffah', { 0: vendor.name }) }).catch(() => {})}
                  style={styles.pillBtn}
                  accessibilityRole="button"
                >
                  <Ionicons name="share-outline" size={18} color={colors.text} />
                  <T variant="label" weight="semibold">
                    {t('مشاركة')}
                  </T>
                </Pressable>
              </Row>
            </Row>
            <T color={colors.body} style={{ fontSize: 16, lineHeight: 32, maxWidth: 760 }}>
              {privacy.vendorText(vendor.about, vendor.id)}
            </T>
            <Row gap={12} style={{ marginTop: 4 }}>
              <Fact label={t('يبدأ من')} value={fromPrice} />
              <Fact label={t('يخدم حتى')} value={vendor.travelKm ? t('{0} كم', { 0: ar(vendor.travelKm) }) : t('في موقعه')} />
              <Fact label={t('الرد على الرسائل')} value={t('خلال ٤٨ ساعة')} />
            </Row>
            <HonorBanner years={store.honorsFor(vendor.id)} />
            {tabBar}
            {tabBody}
          </View>
          <View style={styles.aside}>
            <View>
              <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
                {t('يبدأ من')}
              </T>
              <T style={{ fontFamily: fonts.display, fontSize: 32, lineHeight: 44 }} color={colors.primary}>
                {fromPrice}
              </T>
            </View>
            {vendor.packages.map((p) => (
              <Row key={p.name} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 10 }}>
                <T variant="label">{p.name}</T>
                <T variant="label" weight="semibold" color={colors.goldText}>
                  {vendor.priceOnRequest ? t('عند الطلب') : formatPrice(p.price, currency)}
                </T>
              </Row>
            ))}
            {isCouple ? (
              <>
                <Button
                  title={requested ? t('تم إرسال الطلب') : t('اطلبوا عرض سعر')}
                  icon={requested ? 'checkmark-circle' : undefined}
                  kind="gold"
                  disabled={requested}
                  onPress={quote.open}
                />
                <Button title={t('محادثة')} icon="chatbubble-ellipses-outline" kind="outline" onPress={() => router.push(`/chat/${vendor.id}`)} />
              </>
            ) : store.session ? null : (
              <Button title={t('سجّلوا الدخول لطلب عرض سعر')} kind="gold" onPress={() => router.push('/auth/couple-login')} />
            )}
            <T variant="caption" color={colors.textMuted} center style={{ fontSize: 12.5, lineHeight: 20 }}>
              {booked ? t('لديكم حجز مؤكد مع هذا المقدم. يمكنكم الآن رؤية رقمه وتقييمه.') : t('التواصل والحجز داخل myzaffah يحفظ حقكم في التقييم والاعتراض.')}
            </T>
          </View>
        </Wrap>
        <View style={{ flex: 1 }} />
        <SiteFooter />
        {quote.element}
      </ScrollView>
    );
  }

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
                <Pressable onPress={goBack} style={styles.roundBtn} accessibilityLabel={t('رجوع')}>
                  <Ionicons name={backIcon()} size={20} color={colors.text} />
                </Pressable>
                <Row gap={8}>
                  <Pressable
                    onPress={() => Share.share({ message: t('{0} على myzaffah', { 0: vendor.name }) }).catch(() => {})}
                    style={styles.roundBtn}
                    accessibilityLabel={t('مشاركة')}
                  >
                    <Ionicons name="share-outline" size={19} color={colors.text} />
                  </Pressable>
                  {isCouple ? (
                    <Pressable onPress={() => store.toggleFavorite(vendor.id)} style={styles.roundBtn} accessibilityLabel={t('حفظ في المفضلة')}>
                      <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.rose : colors.text} />
                    </Pressable>
                  ) : null}
                </Row>
              </View>
              <View style={styles.counter}>
                <T variant="caption" color="#fff" style={{ fontSize: 12 }}>
                  {t('{0} / {1} · اسحبوا للمزيد', { 0: ar(index + 1), 1: ar(vendor.media.length) })}
                </T>
              </View>
            </View>

            <View style={styles.sheet}>
              <VendorBadges vendor={vendor} />
              <T variant="display">{vendor.name}</T>
              <Row gap={8}>
                {count ? <Stars value={rating} size={16} /> : null}
                <T variant="label" weight="bold">
                  {count ? formatRating(rating) : t('جديد على myzaffah')}
                </T>
                <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
                  {count ? t('({0} تقييم) · {1}', { 0: ar(count), 1: t(city?.name ?? '') }) : `· ${t(city?.name ?? '')}`}
                </T>
              </Row>
              <T color={colors.body}>{privacy.vendorText(vendor.about, vendor.id)}</T>

              <Row gap={10} style={{ marginTop: 4 }}>
                <Fact label={t('يبدأ من')} value={fromPrice} />
                <Fact label={t('يخدم حتى')} value={vendor.travelKm ? t('{0} كم', { 0: ar(vendor.travelKm) }) : t('في موقعه')} />
                <Fact label={t('الرد على الرسائل')} value={t('خلال ٤٨ ساعة')} />
              </Row>

              <HonorBanner years={store.honorsFor(vendor.id)} />

              {tabBar}

              {tabBody}
            </View>
          </View>
        )}
      />

      {isCouple ? (
        <View style={styles.cta}>
          <View>
            <T variant="caption" color={colors.textMuted}>
              {t('يبدأ من')}
            </T>
            <T style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 28 }}>{fromPrice}</T>
          </View>
          <Button
            title={requested ? t('تم إرسال الطلب') : t('اطلبوا عرض سعر')}
            icon={requested ? 'checkmark-circle' : undefined}
            style={{ flex: 1 }}
            disabled={requested}
            onPress={quote.open}
          />
          <Pressable onPress={() => router.push(`/chat/${vendor.id}`)} style={styles.chatBtn} accessibilityLabel={t('محادثة')}>
            <Ionicons name="chatbubble-ellipses-outline" size={22} color={colors.primary} />
          </Pressable>
        </View>
      ) : null}
      {quote.element}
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
  mosaic: { flexDirection: 'row', gap: 12, height: 432, borderRadius: 24, overflow: 'hidden' },
  allPhotos: { position: 'absolute', bottom: 12, end: 12, backgroundColor: colors.surface, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 14 },
  pillBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingHorizontal: 18, borderRadius: 22, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface },
  aside: { width: 360, backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 24, gap: 14, position: 'sticky' as 'relative', top: 24, shadowColor: '#231F1C', shadowOpacity: 0.07, shadowRadius: 30, shadowOffset: { width: 0, height: 10 } },
  signup: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.royalSoft, borderRadius: 14, padding: 14 },
  note: { backgroundColor: colors.surfaceAlt, borderRadius: 14, padding: 12, alignItems: 'flex-start' },
  videoLink: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 },
  chatBtn: { width: 52, height: 52, borderRadius: 14, borderWidth: 1.5, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
});

