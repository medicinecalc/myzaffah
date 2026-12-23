import { t } from '../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { categoryById } from '../data/categories';
import type { Vendor } from '../data/vendors';
import type { CurrencyCode } from '../lib/currency';
import { honorYear } from '../lib/honors';
import { HonorPill } from './Pearl';
import { usePrivacy } from '../lib/privacy';
import { formatKm, formatPrice } from '../lib/format';
import { useStore } from '../state/AppStore';
import { colors, radius, shadow, space } from '../theme';
import { Photo, Rating, Row, T, Tag } from './ui';

/** The big listing card: photo, name, the vendor's own short description, rating, and quick facts. */
export function VendorCard({ vendor, distance, currency }: { vendor: Vendor; distance?: number; currency: CurrencyCode }) {
  const { favorites, toggleFavorite, ratingFor, session, honorsFor, isFounding } = useStore();
  const privacy = usePrivacy();
  const honored = honorsFor(vendor.id).includes(honorYear());
  const saved = favorites.includes(vendor.id);
  const { rating, count } = ratingFor(vendor.id);
  const cat = categoryById(vendor.categoryId);
  const cover = vendor.media[0];

  return (
    <Pressable
      onPress={() => router.push(`/vendor/${vendor.id}`)}
      accessibilityRole="button"
      accessibilityLabel={vendor.name}
      style={({ pressed }) => [styles.card, shadow, pressed && { opacity: 0.94 }]}
    >
      <View>
        <Photo uri={cover?.uri} seed={cover?.seed ?? 0} icon={cat?.icon} rounded={0} style={{ height: 196 }} />
        {session?.kind === 'couple' ? (
          <Pressable
            onPress={() => toggleFavorite(vendor.id)}
            hitSlop={8}
            accessibilityLabel={saved ? t('إزالة من المفضلة') : t('حفظ في المفضلة')}
            style={styles.heart}
          >
            <Ionicons name={saved ? 'heart' : 'heart-outline'} size={20} color={saved ? colors.rose : colors.text} />
          </Pressable>
        ) : null}
        {honored ? (
          <View style={styles.honor}>
            <HonorPill year={honorYear()} onPhoto />
          </View>
        ) : null}
        <View style={styles.dots}>
          {vendor.media.slice(0, 5).map((m, i) => (
            <View key={m.id} style={[styles.dot, i === 0 && { backgroundColor: '#fff', width: 16 }]} />
          ))}
        </View>
      </View>
      <View style={{ padding: space.lg, paddingTop: 14, gap: 6 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <T variant="heading" style={{ fontSize: 18, flex: 1 }} numberOfLines={1}>
            {vendor.name}
          </T>
          <Rating value={rating} count={count} />
        </Row>
        <T color={colors.body} style={{ fontSize: 14, lineHeight: 23 }} numberOfLines={2}>
          {privacy.vendorText(vendor.short, vendor.id)}
        </T>
        <Row gap={6} style={{ flexWrap: 'wrap', marginTop: 4 }}>
          {distance !== undefined ? <Tag label={formatKm(distance)} icon="navigate-outline" tone="grey" /> : null}
          <Tag label={vendor.priceOnRequest ? t('السعر عند الطلب') : t('يبدأ من {0}', { 0: formatPrice(vendor.priceFrom, currency) })} tone="gold" />
          {vendor.womenOnlyStaff ? <Tag label={t('إدارة وطاقم نسائي')} icon="woman" tone="pink" /> : null}
          {isFounding(vendor.id) ? <Tag label={t('من المؤسسين')} icon="ribbon-outline" tone="royal" /> : null}
        </Row>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.xxl, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  heart: {
    position: 'absolute',
    top: 12,
    end: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  honor: { position: 'absolute', top: 14, start: 12 },
  dots: { position: 'absolute', bottom: 10, alignSelf: 'center', flexDirection: 'row', gap: 5 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.6)' },
});

