import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InviteCard } from '../components/InviteCard';
import { Button, Card, Field, Header, Row, T } from '../components/ui';
import { INVITE_STYLES, type Invitation } from '../data/planning';
import { t } from '../lib/i18n';
import { downloadInvite, rsvpLink, shareInvite } from '../lib/invite';
import { useWide } from '../lib/layout';
import { useInvitation } from '../lib/useInvitation';
import { useStore } from '../state/AppStore';
import { colors, radius } from '../theme';

/**
 * The couple designs their invitation card: four styles, their own words and, if they like, their photo.
 * It is sent as a picture with the RSVP link under it.
 */
export default function InvitationEditor() {
  const wide = useWide();
  const store = useStore();
  const start = useInvitation();
  const [inv, setInv] = useState<Invitation>(start.inv);
  const [saved, setSaved] = useState(start.saved);
  const [note, setNote] = useState('');
  const set = (p: Partial<Invitation>) => {
    setInv((x) => ({ ...x, ...p }));
    setSaved(false);
  };
  const link = rsvpLink('demo');
  const text = t('يسرّنا دعوتكم لحضور حفل زفاف {0}. نرجو تأكيد حضوركم من الرابط:', { 0: inv.names }) + `\n${link}`;

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8, allowsEditing: true, aspect: [1, 1] });
    if (!res.canceled && res.assets[0]) set({ photoUri: res.assets[0].uri });
  };

  const editor = (
    <View style={{ gap: 16, flex: 1 }}>
      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('التصميم')}</T>
        <Row gap={10} style={{ flexWrap: 'wrap' }}>
          {INVITE_STYLES.map((s) => {
            const on = inv.style === s.id;
            return (
              <Pressable key={s.id} onPress={() => set({ style: s.id })} style={[styles.swatch, on && { borderColor: colors.gold, borderWidth: 2.5 }]} accessibilityRole="radio" accessibilityState={{ selected: on }}>
                <View style={{ flexDirection: 'row', height: 34, borderRadius: 8, overflow: 'hidden' }}>
                  <View style={{ flex: 1, backgroundColor: s.bg }} />
                  <View style={{ flex: 1, backgroundColor: s.card }} />
                  <View style={{ width: 10, backgroundColor: s.accent }} />
                </View>
                <T variant="caption" center style={{ fontSize: 12.5 }}>
                  {t(s.name)}
                </T>
              </Pressable>
            );
          })}
        </Row>
      </Card>
      <Card style={{ gap: 12 }}>
        <T variant="heading">{t('النص')}</T>
        <Field label={t('اسما العروسين')} value={inv.names} onChangeText={(x) => set({ names: x })} />
        <Field label={t('الداعون')} value={inv.hosts} onChangeText={(x) => set({ hosts: x })} placeholder={t('مثال: عائلة العتيبي وعائلة الشمري')} />
        <Field label={t('المكان')} value={inv.venue} onChangeText={(x) => set({ venue: x })} placeholder={t('مثال: قاعة الياقوت، الرياض')} />
        <Field label={t('عبارة ختامية')} value={inv.message} onChangeText={(x) => set({ message: x })} />
      </Card>
      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('صورة العروسين (اختياري)')}</T>
        <T variant="caption" color={colors.textMuted}>
          {t('تظهر في دائرة أعلى البطاقة. يمكنكم تركها دون صورة.')}
        </T>
        <Row gap={8}>
          <Button title={inv.photoUri ? t('تغيير الصورة') : t('إضافة صورة')} icon="image-outline" kind="outline" small onPress={pickPhoto} />
          {inv.photoUri ? <Button title={t('إزالة الصورة')} kind="ghost" small onPress={() => set({ photoUri: null })} /> : null}
        </Row>
      </Card>
    </View>
  );

  const preview = (
    <View style={{ gap: 14, alignItems: 'center', width: wide ? 380 : '100%' }}>
      <InviteCard inv={inv} date={start.date} width={wide ? 360 : 300} />
      <View style={styles.linkBox}>
        <Ionicons name="link-outline" size={16} color={colors.royal} />
        <T variant="caption" color={colors.royal} style={{ flex: 1, writingDirection: 'ltr', fontSize: 12.5 }} numberOfLines={1}>
          {link}
        </T>
      </View>
      <T variant="caption" color={colors.textMuted} center style={{ maxWidth: 340 }}>
        {t('تصل البطاقة صورةً وتحتها رابط تأكيد الحضور. لكل بيت رابطه الخاص من صفحة الضيوف.')}
      </T>
      <View style={{ gap: 8, width: '100%', maxWidth: 360 }}>
        <Button
          title={saved ? t('تم الحفظ') : t('حفظ البطاقة')}
          icon={saved ? 'checkmark' : 'save-outline'}
          disabled={saved || !inv.names.trim()}
          onPress={() => {
            store.saveInvitation(inv);
            setSaved(true);
          }}
        />
        <Button title={t('تحميل صورة البطاقة')} icon="download-outline" kind="outline" onPress={() => downloadInvite(inv, start.date)} />
        <Button
          title={t('مشاركة عبر واتساب')}
          icon="logo-whatsapp"
          kind="gold"
          onPress={async () => {
            const how = await shareInvite(inv, start.date, text);
            setNote(how === 'text' ? t('فتحنا واتساب بالنص والرابط. أرفقوا صورة البطاقة التي حمّلتموها.') : '');
          }}
        />
        <Button title={t('معاينة صفحة الضيف')} icon="eye-outline" kind="ghost" onPress={() => router.push('/rsvp/demo')} />
        {note ? (
          <T variant="caption" color={colors.primary} center>
            {note}
          </T>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={wide ? { width: '100%', maxWidth: 1240, alignSelf: 'center', paddingHorizontal: 12 } : undefined}>
        <Header title={t('بطاقة الدعوة')} subtitle={t('صمّموها وأرسلوها مجانًا عبر واتساب')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/planning'))} />
      </View>
      <ScrollView contentContainerStyle={[{ padding: 20, paddingBottom: 60, gap: 20 }, wide && { width: '100%', maxWidth: 1240, alignSelf: 'center', flexDirection: 'row', alignItems: 'flex-start', gap: 32, paddingHorizontal: 32 }]}>
        {wide ? (
          <>
            {editor}
            {preview}
          </>
        ) : (
          <>
            {preview}
            {editor}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  swatch: { width: 104, gap: 6, padding: 6, borderRadius: 12, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  linkBox: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.royalSoft, borderRadius: radius.md, paddingVertical: 8, paddingHorizontal: 12, width: '100%', maxWidth: 360 },
});
