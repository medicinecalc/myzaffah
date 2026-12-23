import { column, useWide } from '../../lib/layout';
import { backIcon, isRTL, t, writingDirection } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, Image, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookingCard, bookingDate } from '../../components/BookingCard';
import { Button, Chip, Empty, Field, Photo, RoundButton, Row, T } from '../../components/ui';
import type { Booking } from '../../data/bookings';
import { currencyOfCity } from '../../data/regions';
import { categoryById } from '../../data/categories';
import { ar, formatPrice, toWesternDigits } from '../../lib/format';
import { useStore, type ChatMessage } from '../../state/AppStore';
import { threadKey } from '../../data/leads';
import { shrinkPhoto } from '../../lib/shrink';
import { colors, fonts, radius } from '../../theme';

function time(iso: string) {
  const d = new Date(iso);
  return ar(`${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`);
}

/**
 * In-app chat between a couple and a vendor. All contact stays here:
 * phone numbers, emails and social handles are masked before a booking,
 * as the vendor agreement requires.
 */
export default function Chat() {
  const wide = useWide();
  const { vendorId, c } = useLocalSearchParams<{ vendorId: string; c?: string }>();
  const store = useStore();
  const vendor = store.getVendor(vendorId);
  const me: ChatMessage['from'] = store.session?.kind === 'vendor' ? 'vendor' : 'couple';
  // A vendor opens one couple's conversation; a couple always sees their own.
  const coupleKey = me === 'vendor' ? c || 'me' : 'me';
  const ownVendor = me !== 'vendor' || (store.session?.kind === 'vendor' && store.session.vendorId === vendorId);
  const [text, setText] = useState('');
  const [warning, setWarning] = useState(false);
  const [offerOpen, setOfferOpen] = useState(false);
  const [pkg, setPkg] = useState(0);
  const [date, setDate] = useState('2027-04-10');
  const [price, setPrice] = useState('');
  const [payment, setPayment] = useState<Booking['payment']>('in_app');
  const list = useRef<FlatList<ChatMessage>>(null);

  if (!vendor || !ownVendor) return <Empty icon="alert-circle" title={t('المحادثة غير موجودة')} />;
  const cat = categoryById(vendor.categoryId);
  const key = threadKey(vendor.id, coupleKey);
  const messages = store.chats[key] ?? [];
  const info = store.threads[key];
  const title = me === 'couple' ? vendor.name : (info?.coupleName ?? t('العرسان'));
  const booked = store.hasBooking(vendor.id, coupleKey);
  const currency = currencyOfCity(vendor.cityId);

  const offerAmount = Number(toWesternDigits(price)) || vendor.packages[pkg]?.price || 0;
  const sendOffer = () => {
    const p = vendor.packages[pkg];
    const amount = offerAmount;
    store.sendOffer(vendor.id, { date: toWesternDigits(date), packageName: p?.name ?? t('باقة خاصة'), price: amount, payment }, coupleKey);
    setOfferOpen(false);
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
  };

  const send = () => {
    if (!text.trim()) return;
    const { flagged } = store.sendMessage(vendor.id, me, text, coupleKey);
    setWarning(flagged);
    setText('');
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
  };

  const attach = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) {
      store.sendPhoto(vendor.id, me, await shrinkPhoto(res.assets[0].uri), coupleKey);
      setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
    }
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top', 'bottom']}>
      <Row gap={12} style={styles.header}>
        <RoundButton icon={backIcon()} label={t('رجوع')} onPress={() => (router.canGoBack() ? router.back() : router.replace(me === 'vendor' ? '/leads' : '/home'))} />
        <Photo seed={vendor.media[0]?.seed} icon={cat?.icon} rounded={20} style={{ width: 40, height: 40 }} />
        <View style={{ flex: 1 }}>
          <T variant="heading" numberOfLines={1}>
            {title}
          </T>
          <Row gap={5}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success }} />
            <T variant="caption" color={colors.textMuted}>
              {me === 'vendor' ? t('الرد خلال ٤٨ ساعة') : t('يلتزم بالرد خلال ٤٨ ساعة')}
            </T>
          </Row>
        </View>
        {me === 'vendor' ? (
          <Button title={t('عرض حجز')} icon="calendar-outline" small kind="gold" onPress={() => { if (info?.request?.date) setDate(info.request.date); setOfferOpen((x) => !x); }} />
        ) : booked ? (
          <Button title={t('حجوزاتي')} icon="calendar-outline" small kind="outline" onPress={() => router.push('/bookings')} />
        ) : null}
      </Row>

      {offerOpen ? (
        <View style={styles.offerForm}>
          <T variant="heading" style={{ fontSize: 16 }}>
            {t('إرسال عرض حجز')}
          </T>
          <T variant="caption" color={colors.textMuted} style={{ fontSize: 12.5 }}>
            {t('يرى العرسان الباقة والسعر وسياسة الإلغاء الخاصة بكم، ويؤكدون الحجز من المحادثة.')}
          </T>
          <Row gap={6} style={{ flexWrap: 'wrap' }}>
            {vendor.packages.map((p, i) => (
              <Chip key={p.name} label={p.name} selected={pkg === i} onPress={() => { setPkg(i); setPrice(''); }} />
            ))}
          </Row>
          <Row gap={10}>
            <View style={{ flex: 1 }}>
              <Field label={t('تاريخ المناسبة')} value={date} onChangeText={setDate} placeholder="2027-04-10" />
            </View>
            <View style={{ flex: 1 }}>
            <Field
              label={t('السعر')}
              value={price}
              onChangeText={setPrice}
              keyboardType="numeric"
              placeholder={formatPrice(vendor.packages[pkg]?.price ?? vendor.priceFrom, currency)}
            />
            </View>
          </Row>
          <Row gap={6}>
            <Chip label={t('الدفع داخل التطبيق')} icon="card-outline" selected={payment === 'in_app'} onPress={() => setPayment('in_app')} />
            <Chip label={t('الدفع مباشرة')} icon="cash-outline" selected={payment === 'direct'} onPress={() => setPayment('direct')} />
          </Row>
          {!vendor.policy.trim() ? (
            <T variant="caption" color={colors.crimson} style={{ fontSize: 12.5 }}>
              {t('أضيفوا سياسة الإلغاء من «صفحتي» أولًا، فالعرسان يوافقون عليها قبل تأكيد الحجز.')}
            </T>
          ) : null}
          <Row gap={8}>
            <Button title={t('إرسال العرض')} icon="send" small style={{ flex: 1 }} disabled={!vendor.policy.trim() || !offerAmount || !/^\d{4}-\d{2}-\d{2}$/.test(toWesternDigits(date))} onPress={sendOffer} />
            <Button title={t('إلغاء')} kind="ghost" small onPress={() => setOfferOpen(false)} />
          </Row>
        </View>
      ) : null}

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={list}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={
            <View style={{ gap: 10 }}>
            {me === 'vendor' && info?.request ? (
              <View style={[styles.notice, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]}>
                <Ionicons name="document-text-outline" size={18} color={colors.primary} />
                <T variant="caption" color={colors.body} style={{ flex: 1, fontSize: 12.5, lineHeight: 20 }}>
                  {t('طلب العرسان: {0}', {
                    0: [t(info.request.event), info.request.date ? bookingDate(info.request.date) : null, info.request.guests ? t('{0} ضيف', { 0: ar(info.request.guests) }) : null]
                      .filter(Boolean)
                      .join(' · '),
                  })}
                </T>
              </View>
            ) : null}
            {booked ? (
              <View style={[styles.notice, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="lock-open-outline" size={18} color={colors.primary} />
                <T variant="caption" color={colors.body} style={{ flex: 1, fontSize: 12.5, lineHeight: 20 }}>
                  {t('تم تأكيد الحجز عبر myzaffah، لذا أصبح بإمكانكم تبادل أرقام الهاتف والبريد الإلكتروني.')}
                </T>
              </View>
            ) : (
              <View style={styles.notice}>
                <Ionicons name="shield-checkmark-outline" size={18} color={colors.goldText} />
                <T variant="caption" color={colors.body} style={{ flex: 1, fontSize: 12.5, lineHeight: 20 }}>
                  {t('نُخفي أرقام الهاتف والبريد والروابط حتى يُؤكَّد الحجز داخل التطبيق. هذا يحفظ حقكم في التقييم والاعتراض، ويحمي مقدم الخدمة من الطلبات الوهمية.')}
                </T>
              </View>
            )}
            </View>
          }
          renderItem={({ item }) => {
            const mine = item.from === me;
            const side = { alignSelf: mine === isRTL() ? 'flex-start' : 'flex-end' } as const;
            const booking = item.bookingId ? store.bookingList.find((b) => b.id === item.bookingId) : undefined;
            if (booking) {
              return (
                <View style={[side, { gap: 6, width: '86%', maxWidth: 380 }]}>
                  <BookingCard booking={booking} viewer={me} compact />
                </View>
              );
            }
            if (item.uri) {
              return (
                <View style={[styles.photoMsg, side]}>
                  <Image source={{ uri: item.uri }} style={{ width: 220, height: 220, borderRadius: 14 }} accessibilityLabel={t('صورة مرسلة')} />
                  <T variant="caption" color={colors.textMuted} style={{ fontSize: 11, alignSelf: 'flex-end' }}>
                    {time(item.at)}
                  </T>
                </View>
              );
            }
            return (
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs, { alignSelf: mine === isRTL() ? 'flex-start' : 'flex-end' }]}>
                <T color={mine ? '#FAF6EE' : colors.text} style={{ fontSize: 14.5, lineHeight: 24 }}>
                  {item.text}
                </T>
                <Row gap={4} style={{ alignSelf: 'flex-end' }}>
                  {item.flagged ? <Ionicons name="eye-off-outline" size={11} color={mine ? colors.goldLight : colors.rose} /> : null}
                  <T variant="caption" color={mine ? colors.onPrimaryMuted : colors.textMuted} style={{ fontSize: 11 }}>
                    {time(item.at)}
                  </T>
                </Row>
              </View>
            );
          }}
        />

        {warning ? (
          <View style={styles.warning}>
            <Ionicons name="alert-circle" size={18} color={colors.rose} />
            <T variant="caption" color={colors.roseText} style={{ flex: 1, fontSize: 12.5 }}>
              {t('أخفينا رقمًا أو رابطًا من رسالتكم. ستظهر معلومات التواصل لكلا الطرفين بعد تأكيد الحجز داخل التطبيق.')}
            </T>
          </View>
        ) : null}

        <Row gap={10} style={styles.composer}>
          <Pressable onPress={attach} style={styles.iconBtn} accessibilityLabel={t('إرسال صورة')}>
            <Ionicons name="image-outline" size={21} color={colors.primary} />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={t('اكتبوا رسالتكم…')}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { writingDirection: writingDirection() }]}
            onSubmitEditing={send}
            returnKeyType="send"
          />
          <Pressable onPress={send} style={[styles.iconBtn, styles.send]} accessibilityLabel={t('إرسال')}>
            <Ionicons name="send" size={18} color="#fff" style={isRTL() ? { transform: [{ scaleX: -1 }] } : undefined} />
          </Pressable>
        </Row>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderStrong, backgroundColor: colors.surface },
  notice: { flexDirection: 'row', gap: 8, backgroundColor: colors.goldSoft, borderRadius: 14, padding: 12, marginBottom: 6, alignItems: 'flex-start' },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, gap: 2 },
  mine: { alignSelf: 'flex-start', backgroundColor: colors.primary, borderBottomStartRadius: 6 },
  theirs: { alignSelf: 'flex-end', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderBottomEndRadius: 6 },
  warning: { flexDirection: 'row', gap: 8, backgroundColor: colors.roseSoft, marginHorizontal: 16, marginBottom: 8, padding: 10, borderRadius: 12 },
  offerForm: { backgroundColor: colors.surface, padding: 16, gap: 10, borderBottomWidth: 1, borderBottomColor: colors.borderStrong },
  photoMsg: { padding: 4, gap: 2, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border },
  composer: { paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.borderStrong, backgroundColor: colors.surface },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  send: { backgroundColor: colors.primary },
  input: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 16,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
});
