import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { InviteCard } from '../../components/InviteCard';
import { LogoMark } from '../../components/Logo';
import { ZelligeBand } from '../../components/Pattern';
import { Button, Card, Chip, Row, T } from '../../components/ui';
import { ar } from '../../lib/format';
import { t } from '../../lib/i18n';
import { useWide } from '../../lib/layout';
import { useInvitation } from '../../lib/useInvitation';
import { useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';

/**
 * The wedding page a guest opens from the WhatsApp link: the card, the evening's timeline, and
 * a one-tap reply. No account needed. The link carries the household's code.
 */
export default function Rsvp() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const store = useStore();
  const wide = useWide();
  const { inv, date } = useInvitation();
  const household = store.guests.find((g) => g.id === code);
  const [count, setCount] = useState(household?.count ?? 2);
  const [answer, setAnswer] = useState<'yes' | 'no' | null>(household && household.rsvp !== 'pending' ? household.rsvp : null);
  const separate = store.wedding?.halls === 'separate';

  const reply = (a: 'yes' | 'no') => {
    setAnswer(a);
    if (household) store.setRsvp(household.id, a);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.royalDeep }} edges={['top']}>
      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ alignItems: 'center', paddingVertical: 22, gap: 6 }}>
          <LogoMark size={36} dark />
          <T variant="caption" color="#C9D4EC">
            {household ? t('دعوة خاصة إلى {0}', { 0: household.name }) : t('دعوة زفاف')}
          </T>
        </View>
        <View style={{ alignItems: 'center', paddingHorizontal: 20 }}>
          <InviteCard inv={inv} date={date} width={wide ? 380 : 320} />
        </View>
        <ZelligeBand id="rsvp-band" height={12} />
        <View style={styles.sheet}>
          <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center', gap: 18 }}>
            <Card style={{ gap: 12 }}>
              <T variant="heading" center>
                {t('هل ستشرّفوننا بالحضور؟')}
              </T>
              {answer ? (
                <View style={{ alignItems: 'center', gap: 6 }}>
                  <Ionicons name={answer === 'yes' ? 'checkmark-circle' : 'heart-outline'} size={40} color={answer === 'yes' ? colors.primary : colors.crimson} />
                  <T center style={{ fontSize: 16, fontFamily: fonts.semibold }}>
                    {answer === 'yes' ? t('شكرًا لكم! سجّلنا حضور {0} أشخاص.', { 0: ar(count) }) : t('شكرًا لإبلاغنا، وسنفتقدكم.')}
                  </T>
                  <Button title={t('تغيير الرد')} kind="ghost" small onPress={() => setAnswer(null)} />
                </View>
              ) : (
                <>
                  <T center color={colors.textMuted}>
                    {t('عدد الحضور من بيتكم')}
                  </T>
                  <Row gap={6} style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
                    {Array.from({ length: Math.max(household?.count ?? 6, 1) }, (_, i) => i + 1).map((n) => (
                      <Chip key={n} label={ar(n)} selected={count === n} onPress={() => setCount(n)} />
                    ))}
                  </Row>
                  <Row gap={10}>
                    <Button title={t('سنحضر بإذن الله')} icon="checkmark" style={{ flex: 1 }} onPress={() => reply('yes')} />
                    <Button title={t('نعتذر')} kind="outline" style={{ flex: 1 }} onPress={() => reply('no')} />
                  </Row>
                </>
              )}
            </Card>

            {separate ? (
              <Card style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Ionicons name="people-outline" size={20} color={colors.royal} />
                <T style={{ flex: 1, fontSize: 14 }}>
                  {household?.section === 'women'
                    ? t('دعوتكم لقسم النساء.')
                    : household?.section === 'men'
                      ? t('دعوتكم لقسم الرجال.')
                      : t('الحفل بقسمين منفصلين للرجال والنساء.')}
                </T>
              </Card>
            ) : null}

            <Card style={{ gap: 4 }}>
              <T variant="heading">{t('برنامج الحفل')}</T>
              {store.timeline.map((it) => (
                <Row key={it.id} gap={12} style={{ paddingVertical: 6 }}>
                  <T style={{ width: 54, fontFamily: fonts.semibold, writingDirection: 'ltr' }} color={colors.goldText}>
                    {ar(it.time)}
                  </T>
                  <T style={{ flex: 1, fontSize: 14.5 }}>{t(it.title)}</T>
                </Row>
              ))}
            </Card>

            {household ? null : (
              <T variant="caption" color={colors.textMuted} center>
                {t('هذه معاينة لما يراه الضيف. يصل لكل بيت رابطه الخاص.')}
              </T>
            )}
            <Button title={t('خططوا لفرحكم مع myzaffah')} kind="ghost" onPress={() => router.replace('/')} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  sheet: { backgroundColor: colors.bg, padding: 20, paddingTop: 24 },
});
