import { t } from '../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, Card, PageTitle, Row, Screen, T } from '../components/ui';
import { ar } from '../lib/format';
import { checkBackend, type BackendStatus } from '../lib/backend';
import { colors } from '../theme';

/** Shows whether the app can reach the myzaffah server. */
export default function Status() {
  const [s, setS] = useState<BackendStatus | null>(null);
  const run = () => {
    setS(null);
    checkBackend().then(setS);
  };
  useEffect(run, []);
  const icon = !s ? 'time-outline' : s.state === 'ok' ? 'checkmark-circle' : s.state === 'off' ? 'cloud-offline-outline' : 'alert-circle';
  const color = !s ? colors.textMuted : s.state === 'ok' ? colors.success : s.state === 'off' ? colors.gold : colors.crimson;
  return (
    <Screen>
      <PageTitle title={t('حالة الخادم')} subtitle={t('هل يستطيع التطبيق الوصول إلى خادم myzaffah؟')} />
      <Card style={{ gap: 10 }}>
        <Row gap={10}>
          <Ionicons name={icon} size={26} color={color} />
          <T variant="heading" style={{ flex: 1 }}>
            {!s
              ? t('جارٍ الفحص…')
              : s.state === 'ok'
                ? t('متصل بالخادم')
                : s.state === 'off'
                  ? t('لم يُربط الخادم بعد')
                  : t('تعذر الوصول إلى الخادم')}
          </T>
        </Row>
        {s && s.state !== 'off' ? (
          <T variant="caption" color={colors.textMuted} style={{ writingDirection: 'ltr' }}>
            {s.host}
            {s.state === 'ok' ? ` · ${ar(s.ms)} ms` : ` · ${s.message}`}
          </T>
        ) : null}
        {s?.state === 'off' ? (
          <T color={colors.body} style={{ fontSize: 14, lineHeight: 22 }}>
            {t('كل البيانات محفوظة في هذا المتصفح حتى يُربط الخادم.')}
          </T>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Button title={t('إعادة الفحص')} small kind="outline" icon="refresh" onPress={run} />
          <Button title={t('الصفحة الرئيسية')} small kind="ghost" onPress={() => router.replace('/')} />
        </View>
      </Card>
    </Screen>
  );
}
