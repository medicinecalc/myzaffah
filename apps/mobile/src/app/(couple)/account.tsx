import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Card, Chip, Row, Screen, T } from '../../components/ui';
import { EVENT_TYPES } from '../../data/planning';
import { REGIONS, cityById, citiesIn } from '../../data/regions';
import { useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

export default function Account() {
  const { session, wedding, region, setRegion, saveWedding, signOut } = useStore();
  if (session?.kind !== 'couple') return null;
  return (
    <Screen>
      <T variant="title">حسابي</T>
      <Card>
        <T variant="heading">{session.name || 'العرسان'}</T>
        <T color={colors.textMuted}>{session.contact}</T>
      </Card>

      <Card>
        <T variant="heading">الدولة</T>
        <T variant="caption" color={colors.textMuted}>
          تغيير الدولة يغيّر مقدمي الخدمات والعملة وأسلوب التحية.
        </T>
        <Row style={{ flexWrap: 'wrap' }}>
          {REGIONS.map((r) => (
            <Chip
              key={r.id}
              label={r.name}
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
              <Chip key={c.id} label={c.name} icon="location" selected={wedding.cityId === c.id} onPress={() => saveWedding({ ...wedding, cityId: c.id })} />
            ))}
          </Row>
        ) : null}
      </Card>

      {wedding ? (
        <Card>
          <T variant="heading">فرحنا</T>
          <T color={colors.textMuted}>المناسبات: {wedding.events.map((e) => EVENT_TYPES.find((x) => x.id === e)?.name).join('، ')}</T>
          <T color={colors.textMuted}>القاعات: {wedding.halls === 'separate' ? 'منفصلة للرجال والنساء' : 'معًا'}</T>
          <Button title="تعديل معلومات الفرح" kind="secondary" icon="create" onPress={() => router.push('/auth/onboarding')} />
        </Card>
      ) : null}

      <View style={{ gap: space.sm }}>
        <Button
          title="تسجيل الخروج"
          kind="danger"
          icon="log-out"
          onPress={() => {
            signOut();
            router.replace('/');
          }}
        />
      </View>
    </Screen>
  );
}
