import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { StarPattern } from '../../components/Pattern';
import { Button, Card, Chip, Field, PageTitle, Row, Screen, T, Tag } from '../../components/ui';
import type { Household, Rsvp, Side } from '../../data/guests';
import { cityById, regionById } from '../../data/regions';
import { ar, formatGregorian, formatPrice, toWesternDigits } from '../../lib/format';
import { downloadInvite, inviteSvg } from '../../lib/invite';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow } from '../../theme';

const RSVP_TAG: Record<Rsvp, { label: string; tone: 'green' | 'gold' | 'rose' }> = {
  yes: { label: 'أكّدوا الحضور', tone: 'green' },
  pending: { label: 'بانتظار الرد', tone: 'gold' },
  no: { label: 'اعتذروا', tone: 'rose' },
};

/** Price of the WhatsApp invitations add-on, per wedding (couples browse for free). */
const INVITES_ADDON = { SA: 79, AE: 79, JO: 15, IQ: 30000 } as const;

export default function Guests() {
  const store = useStore();
  const { guests, wedding, region, session } = store;
  const [side, setSide] = useState<'all' | Side>('all');
  const [adding, setAdding] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const reg = regionById(region);

  const shown = useMemo(() => guests.filter((g) => side === 'all' || g.side === side), [guests, side]);
  const people = guests.reduce((s, g) => s + g.count, 0);
  const yes = guests.filter((g) => g.rsvp === 'yes').reduce((s, g) => s + g.count, 0);
  const unsent = guests.filter((g) => !g.sent);

  const date = wedding?.date ? formatGregorian(new Date(wedding.date)) : 'التاريخ لاحقًا';
  const place = cityById(wedding?.cityId ?? '')?.name ?? '';
  const names = session?.kind === 'couple' && session.name ? session.name : 'العروسين';

  return (
    <Screen>
      <PageTitle title="الضيوف" subtitle="ادعوا العائلات بيتًا بيتًا وتابعوا الردود" right={<Button title="إضافة" icon="add" small onPress={() => setAdding((a) => !a)} style={{ paddingHorizontal: 14 }} />} />

      <View style={styles.summary}>
        <StarPattern id="guests" opacity={0.1} />
        <Stat value={ar(guests.length)} label="بيت مدعو" />
        <View style={styles.sep} />
        <Stat value={ar(people)} label="ضيف" />
        <View style={styles.sep} />
        <Stat value={ar(yes)} label="أكّدوا الحضور" />
      </View>

      {adding ? <AddGuest onDone={() => setAdding(false)} /> : null}

      {/* Invitation card */}
      <Card raised style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <View style={styles.cardPreview}>
          <View style={styles.cardArch}>
            <T style={{ fontFamily: fonts.calligraphy, fontSize: 13, lineHeight: 22 }} color={colors.primary} center numberOfLines={2}>
              {names}
            </T>
          </View>
        </View>
        <View style={{ flex: 1, gap: 6 }}>
          <T variant="heading" style={{ fontSize: 16 }}>
            بطاقة الدعوة
          </T>
          <T variant="caption" color={colors.textMuted}>
            {date}
            {place ? ` · ${place}` : ''}
          </T>
          <Button
            title="تحميل البطاقة"
            icon="download-outline"
            kind="outline"
            small
            onPress={() => downloadInvite(inviteSvg({ names, date, place: place ? `في ${place}` : '' }))}
          />
        </View>
      </Card>

      {unsent.length ? (
        <Card style={{ backgroundColor: colors.goldSoft, borderColor: '#EADCC0', gap: 10 }}>
          <Row gap={10}>
            <Ionicons name="logo-whatsapp" size={22} color={colors.success} />
            <T variant="heading" style={{ flex: 1, fontSize: 15.5 }}>
              {ar(unsent.length)} بيوت لم تصلهم الدعوة
            </T>
          </Row>
          {confirmSend ? (
            <>
              <T color={colors.body} style={{ fontSize: 14 }}>
                إرسال الدعوات عبر واتساب إضافة مدفوعة بمبلغ {formatPrice(INVITES_ADDON[region], reg.currency)} لكل الفرح، وتشمل متابعة الردود تلقائيًا.
              </T>
              <Row>
                <Button
                  title="تفعيل وإرسال"
                  kind="gold"
                  small
                  style={{ flex: 1 }}
                  onPress={() => {
                    store.sendInvites(unsent.map((g) => g.id));
                    setConfirmSend(false);
                  }}
                />
                <Button title="لاحقًا" kind="ghost" small onPress={() => setConfirmSend(false)} />
              </Row>
            </>
          ) : (
            <Button title="إرسال الدعوات عبر واتساب" kind="primary" small icon="send" onPress={() => setConfirmSend(true)} />
          )}
        </Card>
      ) : null}

      <Row>
        <Chip label="الكل" selected={side === 'all'} onPress={() => setSide('all')} />
        <Chip label="أهل العروس" selected={side === 'bride'} onPress={() => setSide('bride')} />
        <Chip label="أهل العريس" selected={side === 'groom'} onPress={() => setSide('groom')} />
      </Row>

      <View style={{ gap: 10 }}>
        {shown.map((g) => (
          <GuestRow key={g.id} g={g} onRsvp={(r) => store.setRsvp(g.id, r)} />
        ))}
      </View>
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

function GuestRow({ g, onRsvp }: { g: Household; onRsvp: (r: Rsvp) => void }) {
  const [open, setOpen] = useState(false);
  const tag = g.sent ? RSVP_TAG[g.rsvp] : { label: 'لم تُرسل', tone: 'grey' as const };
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
            {ar(g.count)} أشخاص · من طرف {g.inviter}
          </T>
        </View>
        <Tag label={tag.label} tone={tag.tone} />
      </Row>
      {open && g.sent ? (
        <Row style={{ marginTop: 10 }}>
          <Chip label="حاضرون" selected={g.rsvp === 'yes'} onPress={() => onRsvp('yes')} />
          <Chip label="بانتظار" selected={g.rsvp === 'pending'} onPress={() => onRsvp('pending')} />
          <Chip label="معتذرون" selected={g.rsvp === 'no'} onPress={() => onRsvp('no')} />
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
  const n = Number(toWesternDigits(count)) || 0;
  return (
    <Card style={{ gap: 12 }}>
      <T variant="heading">بيت جديد</T>
      <Field label="اسم البيت أو العائلة" value={name} onChangeText={setName} placeholder="مثال: بيت أبو محمد" />
      <Row style={{ alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Field label="رقم واتساب" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="٠٥xxxxxxxx" />
        </View>
        <View style={{ width: 100 }}>
          <Field label="العدد" value={count} onChangeText={setCount} keyboardType="number-pad" placeholder="٤" />
        </View>
      </Row>
      <Row>
        <Chip label="أهل العروس" selected={side === 'bride'} onPress={() => setSide('bride')} />
        <Chip label="أهل العريس" selected={side === 'groom'} onPress={() => setSide('groom')} />
      </Row>
      <Button
        title="حفظ"
        disabled={!name.trim() || n < 1}
        onPress={() => {
          addGuest({ name: name.trim(), phone: toWesternDigits(phone), count: n, side, inviter: side === 'bride' ? 'أهل العروس' : 'أهل العريس', section: wedding?.halls === 'separate' ? 'women' : 'all' });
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
