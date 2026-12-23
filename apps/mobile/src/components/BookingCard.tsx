import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Booking } from '../data/bookings';
import { currencyOfCity } from '../data/regions';
import { formatGregorian, formatPrice } from '../lib/format';
import { t } from '../lib/i18n';
import { useStore } from '../state/AppStore';
import { colors, fonts } from '../theme';
import { Button, Row, T, Tag } from './ui';

const STATUS: Record<Booking['status'], { label: string; tone: 'gold' | 'green' | 'grey' | 'rose' | 'royal' }> = {
  offered: { label: 'بانتظار الموافقة', tone: 'gold' },
  confirmed: { label: 'حجز مؤكد', tone: 'green' },
  declined: { label: 'مرفوض', tone: 'grey' },
  cancelled: { label: 'ملغى', tone: 'rose' },
  completed: { label: 'تم', tone: 'royal' },
};

export function bookingDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : formatGregorian(d);
}

/**
 * A booking offer as the couple and the vendor see it: package, date, price, how it is paid and the
 * vendor's cancellation policy. The couple accepts it here, which confirms the booking in the app.
 */
export function BookingCard({ booking, viewer, compact }: { booking: Booking; viewer: 'couple' | 'vendor'; compact?: boolean }) {
  const store = useStore();
  const vendor = store.getVendor(booking.vendorId);
  const [showPolicy, setShowPolicy] = useState(!compact);
  const [agree, setAgree] = useState(false);
  const st = STATUS[booking.status];
  const currency = vendor ? currencyOfCity(vendor.cityId) : 'SAR';

  return (
    <View style={styles.card}>
      <Row style={{ justifyContent: 'space-between' }}>
        <Row gap={8}>
          <Ionicons name="calendar-outline" size={18} color={colors.royal} />
          <T variant="heading" style={{ fontSize: 16 }}>
            {t('عرض حجز')}
          </T>
        </Row>
        <Tag label={t(st.label)} tone={st.tone} />
      </Row>
      {viewer === 'vendor' ? <Line label={t('العرسان')} value={booking.coupleName} /> : <Line label={t('مقدم الخدمة')} value={vendor?.name ?? ''} />}
      <Line label={t('الباقة')} value={t(booking.packageName)} />
      <Line label={t('التاريخ')} value={bookingDate(booking.date)} />
      <Line label={t('السعر')} value={formatPrice(booking.price, currency)} strong />
      <Line label={t('الدفع')} value={booking.payment === 'in_app' ? t('داخل التطبيق') : t('مباشرة لمقدم الخدمة')} />
      <Pressable onPress={() => setShowPolicy((x) => !x)} accessibilityRole="button">
        <Row gap={6}>
          <Ionicons name={showPolicy ? 'chevron-up' : 'chevron-down'} size={14} color={colors.royal} />
          <T variant="label" color={colors.royal} style={{ fontSize: 13.5 }}>
            {t('سياسة الإلغاء')}
          </T>
        </Row>
      </Pressable>
      {showPolicy ? (
        <T color={colors.body} style={{ fontSize: 13, lineHeight: 22 }}>
          {booking.policy}
        </T>
      ) : null}
      {booking.status === 'offered' && viewer === 'couple' ? (
        <View style={{ gap: 8, marginTop: 4 }}>
          <Pressable onPress={() => setAgree((x) => !x)} accessibilityRole="checkbox" accessibilityState={{ checked: agree }}>
            <Row gap={8} style={{ alignItems: 'flex-start' }}>
              <Ionicons name={agree ? 'checkbox' : 'square-outline'} size={20} color={colors.primary} />
              <T style={{ flex: 1, fontSize: 13, lineHeight: 21 }}>{t('قرأنا سياسة الإلغاء ونوافق عليها')}</T>
            </Row>
          </Pressable>
          <Row gap={8}>
            <Button title={t('تأكيد الحجز')} icon="checkmark-circle" small disabled={!agree} style={{ flex: 1 }} onPress={() => store.respondToOffer(booking.id, true)} />
            <Button title={t('رفض')} kind="outline" small style={{ flex: 1 }} onPress={() => store.respondToOffer(booking.id, false)} />
          </Row>
        </View>
      ) : null}
      {booking.status === 'offered' && viewer === 'vendor' ? (
        <T variant="caption" color={colors.textMuted}>
          {t('بانتظار رد العرسان.')}
        </T>
      ) : null}
    </View>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <Row style={{ justifyContent: 'space-between', gap: 12 }}>
      <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
        {label}
      </T>
      <T variant="label" style={{ fontSize: strong ? 15.5 : 14, fontFamily: strong ? fonts.bold : fonts.medium, flexShrink: 1 }} color={strong ? colors.goldText : colors.text}>
        {value}
      </T>
    </Row>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.gold, borderRadius: 18, padding: 14, gap: 8, width: '100%', maxWidth: 380 },
});
