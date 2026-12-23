import { t } from '../lib/i18n';
import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { EVENT_TYPES } from '../data/planning';
import type { Vendor } from '../data/vendors';
import { toWesternDigits } from '../lib/format';
import { useWide } from '../lib/layout';
import { useStore } from '../state/AppStore';
import { colors } from '../theme';
import { Button, Chip, Field, Row, T } from './ui';

/**
 * The couple tells the vendor what they need: which event, the date, how many guests and a message.
 * It starts the conversation, and the vendor sees it as a new request.
 */
export function useQuoteRequest(vendor: Vendor | undefined) {
  const store = useStore();
  const wide = useWide();
  const [open, setOpen] = useState(false);
  const w = store.wedding;
  const guestsFromList = store.guests.reduce((s, g) => s + g.count, 0);
  const [event, setEvent] = useState<string>(w?.events.includes('zaffa') || !w?.events.length ? 'zaffa' : w.events[0]);
  const [date, setDate] = useState(w?.date ?? '');
  const [guests, setGuests] = useState(guestsFromList ? String(guestsFromList) : '');
  const [message, setMessage] = useState('');

  const dateOk = !date.trim() || /^\d{4}-\d{2}-\d{2}$/.test(toWesternDigits(date.trim()));
  const send = () => {
    if (!vendor) return;
    const ev = EVENT_TYPES.find((e) => e.id === event)!;
    store.requestQuote(vendor.id, {
      event: ev.name,
      date: date.trim() ? toWesternDigits(date.trim()) : null,
      guests: Number(toWesternDigits(guests)) || 0,
      message: message.trim() || t('السلام عليكم، نود معرفة الباقات والأسعار المتاحة لمناسبتنا.'),
    });
    setOpen(false);
    router.push(`/chat/${vendor.id}`);
  };

  const element = !vendor ? null : (
    <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable style={[styles.backdrop, wide && { justifyContent: 'center' }]} onPress={() => setOpen(false)}>
        <Pressable style={[styles.sheet, wide && { borderRadius: 24 }]} onPress={() => {}}>
          <ScrollView contentContainerStyle={{ gap: 12 }}>
            <T variant="section">{t('طلب عرض سعر من {0}', { 0: vendor.name })}</T>
            <T variant="caption" color={colors.textMuted}>
              {t('يصل طلبكم إلى مقدم الخدمة في المحادثة، ويرد عليكم بالتفاصيل أو بعرض حجز.')}
            </T>
            <T variant="label">{t('المناسبة')}</T>
            <Row gap={6} style={{ flexWrap: 'wrap' }}>
              {EVENT_TYPES.map((e) => (
                <Chip key={e.id} label={t(e.name)} selected={event === e.id} onPress={() => setEvent(e.id)} />
              ))}
            </Row>
            <Row gap={10}>
              <View style={{ flex: 1 }}>
                <Field label={t('التاريخ')} value={date} onChangeText={setDate} placeholder="2027-04-10" hint={dateOk ? t('اتركوه فارغًا إن لم يتحدد') : t('اكتبوا التاريخ هكذا: 2027-04-10')} />
              </View>
              <View style={{ flex: 1 }}>
                <Field label={t('عدد الضيوف')} value={guests} onChangeText={setGuests} keyboardType="numeric" placeholder="300" />
              </View>
            </Row>
            <Field label={t('رسالتكم')} value={message} onChangeText={setMessage} multiline placeholder={t('ما الذي تحتاجونه؟ الألوان، الطابع، أي تفاصيل مهمة')} />
            <Row gap={8}>
              <Button title={t('إرسال الطلب')} icon="send" kind="gold" style={{ flex: 1 }} disabled={!dateOk} onPress={send} />
              <Button title={t('إلغاء')} kind="ghost" onPress={() => setOpen(false)} />
            </Row>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );

  return { open: () => setOpen(true), element };
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(15,20,18,0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 520, maxHeight: '90%', backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 28 },
});
