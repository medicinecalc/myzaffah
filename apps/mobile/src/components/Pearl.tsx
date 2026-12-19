import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { ar } from '../lib/format';
import { t } from '../lib/i18n';
import { colors, fonts } from '../theme';
import { Row, T } from './ui';

/** The pearl (al-dana) drawn with a soft sheen. */
export function Pearl({ size = 16 }: { size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: size > 20 ? 1.5 : 1, borderColor: colors.gold }}>
      <LinearGradient colors={['#FFFFFF', '#F3EBDD', '#D9C7A6']} start={{ x: 0.2, y: 0.1 }} end={{ x: 0.9, y: 1 }} style={{ flex: 1 }} />
      <View style={{ position: 'absolute', top: size * 0.18, left: size * 0.22, width: size * 0.28, height: size * 0.22, borderRadius: size, backgroundColor: 'rgba(255,255,255,0.95)' }} />
    </View>
  );
}

/** Pill for an honored vendor, e.g. "Al-Dana 2026". */
export function HonorPill({ year, onPhoto }: { year: number; onPhoto?: boolean }) {
  return (
    <Row
      gap={6}
      style={{
        backgroundColor: colors.primary,
        paddingStart: 5,
        paddingEnd: 10,
        paddingVertical: 4,
        borderRadius: 14,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: onPhoto ? 'rgba(255,255,255,0.5)' : colors.gold,
      }}
    >
      <Pearl size={16} />
      <T variant="caption" color={colors.goldLight} style={{ fontFamily: fonts.semibold, fontSize: 12 }}>
        {t('الدانة {0}', { 0: ar(year) })}
      </T>
    </Row>
  );
}

/** Shown on a vendor's page when they have been honored. Years are newest first. */
export function HonorBanner({ years }: { years: number[] }) {
  if (!years.length) return null;
  const [latest, ...earlier] = years;
  return (
    <Row gap={14} style={{ backgroundColor: colors.primary, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.gold, alignItems: 'center' }}>
      <Pearl size={44} />
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="heading" color={colors.goldLight}>
          {t('حاصل على الدانة {0}', { 0: ar(latest) })}
        </T>
        <T variant="caption" color="#E8E1D3" style={{ fontSize: 13, lineHeight: 21 }}>
          {t('يمنحها فريق myzaffah كل سنة لعدد قليل من مقدمي الخدمات بعد مراجعة تقييماتهم وخدمتهم.')}
          {earlier.length ? ` ${t('حصل عليها أيضًا في {0}.', { 0: earlier.map((y) => ar(y)).join(t('، ')) })}` : ''}
        </T>
      </View>
    </Row>
  );
}
