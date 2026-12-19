import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { PrefsBar } from '../../components/PrefsBar';
import { EliteCard } from '../../components/EliteBadge';
import { StarPattern } from '../../components/Pattern';
import { Button, Card, Chip, PageTitle, Row, Screen, T, Tag } from '../../components/ui';
import { EVENT_TYPES } from '../../data/planning';
import { REGIONS, cityById, citiesIn } from '../../data/regions';
import { ar, formatGregorian } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius, shadow } from '../../theme';

export default function Account() {
  const { session, wedding, region, setRegion, setCity, saveWedding, signOut, chats, getVendor, eliteSince, reviews } = useStore();
  if (session?.kind !== 'couple') return null;
  const initial = (session.name || t('ع')).trim().charAt(0);
  const threads = Object.keys(chats).map(getVendor).filter((v) => v !== undefined);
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

      <Card>
        <EliteCard since={eliteSince} reviews={reviews.filter((r) => r.id.startsWith('u-')).length} />
      </Card>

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
          {t('تغيير الدولة يغيّر مقدمي الخدمات والعملة ولهجة التحية.')}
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

      <Card style={{ gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="heading">{t('الإضافات')}</T>
          <Tag label={t('التصفح مجاني')} tone="green" />
        </Row>
        <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
          {t('تصفح مقدمي الخدمات مجاني دائمًا. تدفعون فقط مقابل إضافات مثل إرسال الدعوات عبر واتساب.')}
        </T>
      </Card>

      <Button
        title={t('تسجيل الخروج')}
        kind="danger"
        icon="log-out-outline"
        onPress={() => {
          signOut();
          router.replace('/');
        }}
      />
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
