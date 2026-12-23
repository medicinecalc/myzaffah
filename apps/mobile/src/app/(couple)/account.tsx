import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { PrefsBar } from '../../components/PrefsBar';
import { StarPattern } from '../../components/Pattern';
import { Button, Card, Chip, PageTitle, Row, Screen, T, Tag } from '../../components/ui';
import { EVENT_TYPES, EXTRAS } from '../../data/planning';
import { REGIONS, cityById, citiesIn } from '../../data/regions';
import { ar, formatGregorian } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow } from '../../theme';

export default function Account() {
  const store = useStore();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const { session, wedding, region, setRegion, setCity, saveWedding, signOut, myChats, getVendor } = store;
  if (session?.kind !== 'couple') return null;
  const initial = (session.name || t('ع')).trim().charAt(0);
  const threads = Object.keys(myChats).map(getVendor).filter((v) => v !== undefined);
  return (
    <Screen>
      <PageTitle title={t('حسابي')} />
      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('اللغة والعملة')}</T>
        <PrefsBar />
      </Card>
      <View style={styles.profile}>
        <StarPattern id="account" opacity={0.1} />
        <View style={styles.avatar}>
          <T style={{ fontFamily: fonts.display, fontSize: 26, lineHeight: 36 }} color={colors.primary}>
            {initial}
          </T>
        </View>
        <View style={{ flex: 1 }}>
          <T variant="section" color="#FAF6EE">
            {session.name || t('العرسان')}
          </T>
          <T variant="caption" color={colors.onPrimaryMuted}>
            {ar(session.contact)}
          </T>
        </View>
      </View>

      {threads.length ? (
        <Card style={{ gap: 10 }}>
          <T variant="heading">{t('المحادثات')}</T>
          {threads.map((v) => (
            <Row key={v.id} gap={10}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.primary} />
              <T style={{ flex: 1 }}>{v.name}</T>
              <Button title={t('فتح')} kind="ghost" small onPress={() => router.push(`/chat/${v.id}`)} />
            </Row>
          ))}
        </Card>
      ) : null}

      <Card style={{ gap: 12 }}>
        <T variant="heading">{t('الدولة والمدينة')}</T>
        <T variant="caption" color={colors.textMuted}>
          {t('تغيير الدولة يغيّر مقدمي الخدمات والعملة.')}
        </T>
        <Row style={{ flexWrap: 'wrap' }}>
          {REGIONS.map((r) => (
            <Chip
              key={r.id}
              label={t(r.name)}
              selected={region === r.id}
              onPress={() => {
                setRegion(r.id);
                if (wedding && cityById(wedding.cityId)?.region !== r.id) saveWedding({ ...wedding, cityId: citiesIn(r.id)[0].id });
              }}
            />
          ))}
        </Row>
        {wedding ? (
          <Row style={{ flexWrap: 'wrap' }}>
            {citiesIn(region).map((c) => (
              <Chip key={c.id} label={t(c.name)} icon="location" selected={wedding.cityId === c.id} onPress={() => {
                  saveWedding({ ...wedding, cityId: c.id });
                  setCity(c.id);
                }} />
            ))}
          </Row>
        ) : null}
      </Card>

      {wedding ? (
        <Card style={{ gap: 10 }}>
          <T variant="heading">{t('فرحنا')}</T>
          <Info icon="calendar-outline" text={wedding.date ? formatGregorian(new Date(wedding.date)) : t('لم نحدد التاريخ بعد')} />
          <Info icon="sparkles-outline" text={wedding.events.map((e) => t(EVENT_TYPES.find((x) => x.id === e)?.name ?? '')).join(t('، '))} />
          <Info icon="people-outline" text={wedding.halls === 'separate' ? t('قسم للرجال وقسم للنساء') : t('الحفل معًا (غير منفصل)')} />
          <Button title={t('تعديل معلومات الفرح')} kind="outline" icon="create-outline" small onPress={() => router.push('/auth/onboarding')} />
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="heading">{t('الإضافات المميزة')}</T>
          <Tag label={t('التخطيط مجاني')} tone="green" />
        </Row>
        <T variant="caption" color={colors.textMuted} style={{ fontSize: 13, lineHeight: 20 }}>
          {t('كل أدوات التخطيط والدعوات عبر واتساب مجانية. هذه إضافات اختيارية مدفوعة نطلقها قريبًا.')}
        </T>
        {EXTRAS.map((x) => {
          const on = store.extras.includes(x.id);
          return (
            <Row key={x.id} gap={12} style={{ alignItems: 'flex-start', paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.border }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.royalSoft, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name={x.icon} size={20} color={colors.royal} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T variant="label" weight="semibold">
                  {t(x.name)}
                </T>
                <T variant="caption" color={colors.textMuted} style={{ lineHeight: 19 }}>
                  {t(x.body)}
                </T>
                <Button title={on ? t('سنبلغكم عند الإطلاق ✓') : t('أبلغوني عند الإطلاق')} kind={on ? 'ghost' : 'outline'} small onPress={() => store.toggleExtra(x.id)} style={{ alignSelf: 'flex-start', marginTop: 6 }} />
              </View>
            </Row>
          );
        })}
      </Card>

      <Row gap={14} style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
        <Button title={t('الشروط')} kind="ghost" small onPress={() => router.push('/legal/terms')} />
        <Button title={t('الخصوصية')} kind="ghost" small onPress={() => router.push('/legal/privacy')} />
        <Button title={t('المقالات')} kind="ghost" small onPress={() => router.push('/articles')} />
      </Row>

      {confirmDelete ? (
        <Card style={{ gap: 10, borderColor: colors.crimson }}>
          <T color={colors.crimson} variant="label">
            {t('سيُحذف فرحكم وضيوفكم ومحادثاتكم وخططكم نهائيًا. هل أنتم متأكدون؟')}
          </T>
          <Row gap={8}>
            <Button title={t('نعم، احذفوا حسابي')} kind="danger" small onPress={() => { store.deleteAccount(); router.replace('/'); }} />
            <Button title={t('إلغاء')} kind="ghost" small onPress={() => setConfirmDelete(false)} />
          </Row>
        </Card>
      ) : null}

      <Button
        title={t('تسجيل الخروج')}
        kind="danger"
        icon="log-out-outline"
        onPress={() => {
          signOut();
          router.replace('/');
        }}
      />
      {confirmDelete ? null : <Button title={t('حذف الحساب')} kind="ghost" small onPress={() => setConfirmDelete(true)} />}
    </Screen>
  );
}

function Info({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>['name']; text: string }) {
  return (
    <Row gap={10}>
      <Ionicons name={icon} size={18} color={colors.gold} />
      <T color={colors.body} style={{ flex: 1, fontSize: 14 }}>
        {text}
      </T>
    </Row>
  );
}

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: colors.primary, borderRadius: radius.xxl, padding: 18, overflow: 'hidden', ...shadow },
  avatar: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.goldSoft, borderWidth: 2, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center' },
});
