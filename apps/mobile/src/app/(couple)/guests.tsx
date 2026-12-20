import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { StarPattern } from '../../components/Pattern';
import { Button, Card, Chip, Field, PageTitle, Row, Screen, T, Tag } from '../../components/ui';
import type { Household, Rsvp, Side } from '../../data/guests';
import { ar, toWesternDigits } from '../../lib/format';
import { downloadInvite, openWhatsApp, rsvpLink } from '../../lib/invite';
import { useInvitation } from '../../lib/useInvitation';
import { InviteCard } from '../../components/InviteCard';
import { router } from 'expo-router';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow } from '../../theme';

const RSVP_TAG: Record<Rsvp, { label: string; tone: 'green' | 'gold' | 'rose' }> = {
  yes: { label: 'أكّدوا الحضور', tone: 'green' },
  pending: { label: 'بانتظار الرد', tone: 'gold' },
  no: { label: 'اعتذروا', tone: 'rose' },
};

type Filter = 'all' | Side | 'men' | 'women';

export default function Guests() {
  const store = useStore();
  const { guests, wedding, region } = store;
  const [filter, setFilter] = useState<Filter>('all');
  const [adding, setAdding] = useState(false);
  const separate = wedding?.halls === 'separate';
  const { inv, date } = useInvitation();

  const shown = useMemo(
    () => guests.filter((g) => filter === 'all' || g.side === filter || (separate && (filter === 'men' || filter === 'women') && (g.section === filter || g.section === 'all'))),
    [guests, filter, separate],
  );
  const people = guests.reduce((s, g) => s + g.count, 0);
  const yes = guests.filter((g) => g.rsvp === 'yes').reduce((s, g) => s + g.count, 0);
  const unsent = guests.filter((g) => !g.sent);
  const inSection = (sec: 'men' | 'women') => guests.filter((g) => g.section === sec || g.section === 'all').reduce((s, g) => s + g.count, 0);

  const send = (g: Household) => {
    const text = t('السلام عليكم {0}، يسرّنا دعوتكم لحضور حفل زفاف {1} يوم {2}. نرجو تأكيد حضوركم من الرابط:', { 0: g.name, 1: inv.names, 2: date }) + `\n${rsvpLink(g.id)}`;
    openWhatsApp(g.phone, region, text);
    store.sendInvites([g.id]);
  };

  return (
    <Screen>
      <PageTitle title={t('الضيوف')} subtitle={t('ادعوا العائلات بيتًا بيتًا وتابعوا الردود')} right={<Button title={t('إضافة')} icon="add" small onPress={() => setAdding((a) => !a)} style={{ paddingHorizontal: 14 }} />} />

      <View style={styles.summary}>
        <StarPattern id="guests" opacity={0.1} />
        <Stat value={ar(guests.length)} label={t('بيت مدعو')} />
        <View style={styles.sep} />
        <Stat value={ar(people)} label={t('ضيف')} />
        <View style={styles.sep} />
        <Stat value={ar(yes)} label={t('أكّدوا الحضور')} />
      </View>

      {adding ? <AddGuest onDone={() => setAdding(false)} /> : null}

      {/* Invitation card */}
      <Card raised style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <InviteCard inv={inv} date={date} width={78} />
        <View style={{ flex: 1, gap: 6 }}>
          <T variant="heading" style={{ fontSize: 16 }}>
            {t('بطاقة الدعوة')}
          </T>
          <T variant="caption" color={colors.textMuted}>
            {t('أربعة تصاميم، مع صورتكم إن أحببتم. تصل صورةً وتحتها رابط تأكيد الحضور.')}
          </T>
          <Row gap={8} style={{ flexWrap: 'wrap' }}>
            <Button title={t('تصميم البطاقة')} icon="color-palette-outline" kind="outline" small onPress={() => router.push('/invitation')} />
            <Button title={t('تحميل')} icon="download-outline" kind="ghost" small onPress={() => downloadInvite(inv, date)} />
          </Row>
        </View>
      </Card>

      {unsent.length ? (
        <Card style={{ backgroundColor: colors.goldSoft, borderColor: '#EADCC0', gap: 10 }}>
          <Row gap={10}>
            <Ionicons name="logo-whatsapp" size={22} color={colors.success} />
            <T variant="heading" style={{ flex: 1, fontSize: 15.5 }}>
              {t('{0} بيوت لم تصلهم الدعوة', { 0: ar(unsent.length) })}
            </T>
          </Row>
          <T color={colors.body} style={{ fontSize: 13.5, lineHeight: 22 }}>
            {t('الإرسال مجاني من واتساب الخاص بكم. يفتح واتساب برسالة جاهزة ورابط خاص بكل بيت، وتصلكم ردودهم هنا تلقائيًا.')}
          </T>
          <Button title={t('إرسال إلى {0}', { 0: unsent[0].name })} kind="primary" small icon="logo-whatsapp" onPress={() => send(unsent[0])} />
        </Card>
      ) : null}

      <Row style={{ flexWrap: 'wrap' }}>
        <Chip label={t('الكل')} selected={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label={t('أهل العروس')} selected={filter === 'bride'} onPress={() => setFilter('bride')} />
        <Chip label={t('أهل العريس')} selected={filter === 'groom'} onPress={() => setFilter('groom')} />
        {separate ? (
          <>
            <Chip label={t('قسم النساء ({0})', { 0: ar(inSection('women')) })} icon="woman-outline" selected={filter === 'women'} onPress={() => setFilter('women')} />
            <Chip label={t('قسم الرجال ({0})', { 0: ar(inSection('men')) })} icon="man-outline" selected={filter === 'men'} onPress={() => setFilter('men')} />
          </>
        ) : null}
      </Row>

      <View style={{ gap: 10 }}>
        {shown.map((g) => (
          <GuestRow key={g.id} g={g} separate={separate} onRsvp={(r) => store.setRsvp(g.id, r)} onSend={() => send(g)} />
        ))}
      </View>

      <Button title={t('مخطط الجلوس')} icon="grid-outline" kind="outline" onPress={() => router.push('/seating')} />
    </Screen>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 42 }} color="#FAF6EE">
        {value}
      </T>
      <T variant="caption" color={colors.onPrimaryMuted}>
        {label}
      </T>
    </View>
  );
}

function GuestRow({ g, onRsvp, onSend, separate }: { g: Household; onRsvp: (r: Rsvp) => void; onSend: () => void; separate: boolean }) {
  const [open, setOpen] = useState(false);
  const tag = g.sent ? RSVP_TAG[g.rsvp] : { label: t('لم تُرسل'), tone: 'grey' as const };
  return (
    <Pressable onPress={() => setOpen((o) => !o)} style={styles.row} accessibilityRole="button">
      <Row gap={12}>
        <View style={[styles.avatar, { backgroundColor: g.side === 'bride' ? colors.roseSoft : colors.primarySoft }]}>
          <Ionicons name="home-outline" size={18} color={g.side === 'bride' ? colors.rose : colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <T variant="label" weight="semibold" style={{ fontSize: 15 }}>
            {g.name}
          </T>
          <T variant="caption" color={colors.textMuted}>
            {t('{0} أشخاص · من طرف {1}', { 0: ar(g.count), 1: g.inviter })}
            {separate && g.section !== 'all' ? ` · ${g.section === 'women' ? t('قسم النساء') : t('قسم الرجال')}` : ''}
          </T>
        </View>
        <Tag label={t(tag.label)} tone={tag.tone} />
      </Row>
      {open ? (
        <Row style={{ marginTop: 10, flexWrap: 'wrap' }}>
          {g.sent ? (
            <>
              <Chip label={t('حاضرون')} selected={g.rsvp === 'yes'} onPress={() => onRsvp('yes')} />
              <Chip label={t('بانتظار')} selected={g.rsvp === 'pending'} onPress={() => onRsvp('pending')} />
              <Chip label={t('معتذرون')} selected={g.rsvp === 'no'} onPress={() => onRsvp('no')} />
            </>
          ) : null}
          <Chip label={g.sent ? t('إعادة الإرسال') : t('إرسال عبر واتساب')} icon="logo-whatsapp" onPress={onSend} />
        </Row>
      ) : null}
    </Pressable>
  );
}

function AddGuest({ onDone }: { onDone: () => void }) {
  const { addGuest, wedding } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [count, setCount] = useState('');
  const [side, setSide] = useState<Side>('bride');
  const separate = wedding?.halls === 'separate';
  const [section, setSection] = useState<Household['section']>(separate ? 'women' : 'all');
  const n = Number(toWesternDigits(count)) || 0;
  return (
    <Card style={{ gap: 12 }}>
      <T variant="heading">{t('بيت جديد')}</T>
      <Field label={t('اسم البيت أو العائلة')} value={name} onChangeText={setName} placeholder={t('مثال: بيت أبو محمد')} />
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Field label={t('رقم واتساب')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder={t('٠٥xxxxxxxx')} />
        </View>
        <View style={{ width: 100 }}>
          <Field label={t('العدد')} value={count} onChangeText={setCount} keyboardType="number-pad" placeholder={t('٤')} />
        </View>
      </Row>
      <Row>
        <Chip label={t('أهل العروس')} selected={side === 'bride'} onPress={() => setSide('bride')} />
        <Chip label={t('أهل العريس')} selected={side === 'groom'} onPress={() => setSide('groom')} />
      </Row>
      {separate ? (
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip label={t('قسم النساء')} icon="woman-outline" selected={section === 'women'} onPress={() => setSection('women')} />
          <Chip label={t('قسم الرجال')} icon="man-outline" selected={section === 'men'} onPress={() => setSection('men')} />
          <Chip label={t('القسمان')} selected={section === 'all'} onPress={() => setSection('all')} />
        </Row>
      ) : null}
      <Button
        title={t('حفظ')}
        disabled={!name.trim() || n < 1}
        onPress={() => {
          addGuest({ name: name.trim(), phone: toWesternDigits(phone), count: n, side, inviter: side === 'bride' ? t('أهل العروس') : t('أهل العريس'), section });
          onDone();
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  summary: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primary, borderRadius: radius.xxl, paddingVertical: 18, overflow: 'hidden', ...shadow },
  sep: { width: 1, height: 36, backgroundColor: 'rgba(231,201,138,0.35)' },
  cardPreview: { width: 74, height: 100, backgroundColor: colors.primary, borderRadius: 10, padding: 7 },
  cardArch: {
    flex: 1,
    backgroundColor: colors.bg,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: 1,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  row: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 14 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
