import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BookingCard } from '../components/BookingCard';
import { Button, Card, Chip, Empty, Field, Header, Row, T } from '../components/ui';
import { PROBLEM_REASONS, type Booking, type ProblemReason } from '../data/bookings';
import { t } from '../lib/i18n';
import { column, useWide } from '../lib/layout';
import { useStore } from '../state/AppStore';
import { colors } from '../theme';

/**
 * Bookings confirmed in the app. A problem goes to the vendor first; only if they don't resolve it
 * can the couple pass it to the myzaffah team.
 */
export default function Bookings() {
  const wide = useWide();
  const store = useStore();
  const viewer = store.session?.kind === 'vendor' ? 'vendor' : 'couple';
  // A vendor sees their own customers' bookings; a couple sees the bookings made on this device.
  const mine = store.bookingList.filter((b) => (viewer === 'vendor' && store.session?.kind === 'vendor' ? b.vendorId === store.session.vendorId : (b.coupleKey ?? 'me') === 'me'));

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top']}>
      <Header
        title={viewer === 'vendor' ? t('حجوزات العملاء') : t('حجوزاتي')}
        subtitle={t('كل حجز يُؤكَّد داخل myzaffah')}
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 18, paddingBottom: 60 }}>
        {store.session ? null : (
          <Empty icon="lock-closed-outline" title={t('سجّلوا الدخول لرؤية حجوزاتكم')} />
        )}
        {store.session && mine.length === 0 ? (
          <Empty icon="calendar-outline" title={t('لا توجد حجوزات بعد')} body={t('اطلبوا عرض سعر من مقدم خدمة، وسيصلكم عرض الحجز في المحادثة.')} />
        ) : null}
        {store.session
          ? mine.map((b) => (
              <View key={b.id} style={{ gap: 10 }}>
                <BookingCard booking={b} viewer={viewer} />
                <Row gap={8}>
                  <Button title={t('المحادثة')} icon="chatbubble-ellipses-outline" kind="outline" small onPress={() => router.push(viewer === 'vendor' ? `/chat/${b.vendorId}?c=${encodeURIComponent(b.coupleKey ?? 'me')}` : `/chat/${b.vendorId}`)} />
                  {viewer === 'couple' && b.status === 'confirmed' ? (
                    <Button title={t('قيّموا بعد المناسبة')} icon="star-outline" kind="ghost" small onPress={() => router.push(`/review/${b.vendorId}`)} />
                  ) : null}
                </Row>
                <Problem booking={b} viewer={viewer} />
              </View>
            ))
          : null}
        <Card style={{ gap: 8, backgroundColor: colors.royalSoft, borderColor: colors.royalSoft }}>
          <Row gap={8}>
            <Ionicons name="information-circle-outline" size={18} color={colors.royal} />
            <T variant="label" color={colors.royal}>
              {t('كيف نحل المشكلات؟')}
            </T>
          </Row>
          <T color={colors.body} style={{ fontSize: 13.5, lineHeight: 23 }}>
            {t('١. أبلغوا مقدم الخدمة من هنا، ولديه ٧ أيام للرد والحل حسب سياسته. ٢. إن لم تُحل المشكلة فارفعوها إلى فريق myzaffah وسنراجع المحادثة والاتفاق.')}
          </T>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function Problem({ booking, viewer }: { booking: Booking; viewer: 'couple' | 'vendor' }) {
  const store = useStore();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ProblemReason>('not_as_agreed');
  const [note, setNote] = useState('');
  const p = booking.problem;

  if (p) {
    const label = PROBLEM_REASONS.find((r) => r.id === p.reason)?.label ?? '';
    const where = { with_vendor: 'لدى مقدم الخدمة', with_admin: 'لدى فريق myzaffah', resolved: 'تم الحل' }[p.status];
    return (
      <View style={[styles.problem, p.status === 'resolved' && { backgroundColor: colors.primarySoft, borderColor: colors.primarySoft }]}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="label" color={p.status === 'resolved' ? colors.primary : colors.crimson}>
            {t('مشكلة مُبلَّغ عنها: {0}', { 0: t(label) })}
          </T>
          <T variant="caption" color={colors.textMuted}>
            {t(where)}
          </T>
        </Row>
        {p.note ? <T style={{ fontSize: 13.5, lineHeight: 22 }}>{p.note}</T> : null}
        {p.status === 'with_vendor' && viewer === 'couple' ? (
          <Row gap={8}>
            <Button title={t('رفعها إلى فريق myzaffah')} kind="danger" small onPress={() => store.escalateProblem(booking.id)} />
            <Button title={t('تم الحل')} kind="ghost" small onPress={() => store.resolveProblem(booking.id)} />
          </Row>
        ) : null}
        {p.status === 'with_vendor' && viewer === 'vendor' ? (
          <Button title={t('حللنا المشكلة مع العرسان')} small onPress={() => store.resolveProblem(booking.id)} />
        ) : null}
      </View>
    );
  }
  if (viewer !== 'couple' || booking.status !== 'confirmed') return null;
  if (!open) {
    return <Button title={t('الإبلاغ عن مشكلة')} icon="alert-circle-outline" kind="ghost" small onPress={() => setOpen(true)} style={{ alignSelf: 'flex-start' }} />;
  }
  return (
    <View style={styles.problem}>
      <T variant="label">{t('ما المشكلة؟')}</T>
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {PROBLEM_REASONS.map((r) => (
          <Chip key={r.id} label={t(r.label)} selected={reason === r.id} onPress={() => setReason(r.id)} />
        ))}
      </Row>
      <Field value={note} onChangeText={setNote} multiline placeholder={t('اشرحوا ما حدث باختصار')} />
      <T variant="caption" color={colors.textMuted}>
        {t('يصل البلاغ إلى مقدم الخدمة أولًا.')}
      </T>
      <Row gap={8}>
        <Button title={t('إرسال البلاغ')} small onPress={() => { store.reportProblem(booking.id, reason, note.trim()); setOpen(false); }} />
        <Button title={t('إلغاء')} kind="ghost" small onPress={() => setOpen(false)} />
      </Row>
    </View>
  );
}

const styles = StyleSheet.create({
  problem: { gap: 10, backgroundColor: colors.crimsonSoft, borderWidth: 1, borderColor: colors.crimsonSoft, borderRadius: 16, padding: 14 },
});
