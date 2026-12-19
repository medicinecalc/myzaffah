import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { eliteYear, tierFor, TIERS, REVIEWS_TO_JOIN } from '../lib/badges';
import { ar } from '../lib/format';
import { t } from '../lib/i18n';
import { colors, fonts } from '../theme';
import { Row, T } from './ui';

/** Small pill shown beside a reviewer's name, e.g. "Gold Elite · Year 5". */
export function EliteBadge({ since }: { since: string }) {
  const year = eliteYear(since);
  const tier = tierFor(year);
  return (
    <Row
      gap={4}
      style={{ backgroundColor: tier.bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, alignSelf: 'flex-start' }}
    >
      <Ionicons name="ribbon" size={12} color={tier.fg} />
      <T variant="caption" color={tier.fg} style={{ fontFamily: fonts.semibold, fontSize: 11.5 }}>
        {t(tier.name)}
        {' · '}
        {t('السنة {0}', { 0: ar(year) })}
      </T>
    </Row>
  );
}

/** The couple's own elite status, with the ladder of badges. */
export function EliteCard({ since, reviews }: { since: string | null; reviews: number }) {
  const year = since ? eliteYear(since) : 0;
  const current = since ? tierFor(year).tier : null;
  return (
    <View style={{ gap: 12 }}>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <T variant="heading">{t('شارة النخبة')}</T>
        {since ? <EliteBadge since={since} /> : null}
      </Row>
      <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
        {since
          ? t('شكرًا لتقييماتكم. تظهر شارتكم بجانب اسمكم في كل تقييم، وتترقى كل سنتين.')
          : t('اكتبوا {0} تقييمات لمقدمي الخدمات لتنضموا إلى النخبة. بقي لكم {1}.', { 0: ar(REVIEWS_TO_JOIN), 1: ar(Math.max(0, REVIEWS_TO_JOIN - reviews)) })}
      </T>
      <Row gap={8} style={{ flexWrap: 'wrap' }}>
        {TIERS.map((x) => {
          const on = x.tier === current;
          return (
            <View
              key={x.tier}
              style={{
                flexGrow: 1,
                flexBasis: 120,
                borderRadius: 14,
                padding: 10,
                gap: 4,
                backgroundColor: x.bg,
                borderWidth: 2,
                borderColor: on ? x.fg : 'transparent',
                opacity: current && !on ? 0.55 : 1,
              }}
            >
              <Row gap={6}>
                <Ionicons name="ribbon" size={16} color={x.fg} />
                <T variant="label" color={x.fg} style={{ fontFamily: fonts.semibold, fontSize: 13.5 }}>
                  {t(x.name)}
                </T>
              </Row>
              <T variant="caption" color={x.fg} style={{ fontSize: 12 }}>
                {t(x.years)}
              </T>
            </View>
          );
        })}
      </Row>
    </View>
  );
}
