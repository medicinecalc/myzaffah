import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { categoryById } from '../data/categories';
import type { Vendor } from '../data/vendors';
import { ar, formatKm, formatPrice, formatRating } from '../lib/format';
import { useStore } from '../state/AppStore';
import { colors, radius, space } from '../theme';
import { Badge, Cover, Row, Stars, T } from './ui';

/**
 * Listing card: the vendor's cover photo, name, their own short description,
 * star rating and count, distance, starting price, and a heart to save.
 */
export function VendorCard({ vendor, distance, currency }: { vendor: Vendor; distance?: number; currency: string }) {
  const { favorites, toggleFavorite, ratingFor, session } = useStore();
  const { rating, count } = ratingFor(vendor.id);
  const saved = favorites.includes(vendor.id);
  const cat = categoryById(vendor.categoryId);
  const cover = vendor.media[0];

  return (
    <Pressable
      onPress={() => router.push(`/vendor/${vendor.id}`)}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}
      accessibilityRole="button"
      accessibilityLabel={`${vendor.name}، تقييم ${formatRating(rating)}`}
    >
      <Cover tone={cover.tone} uri={cover.uri} icon={cat?.icon} style={styles.cover} />
      <View style={styles.body}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <T variant="heading" numberOfLines={1} style={{ flex: 1 }}>
            {vendor.name}
          </T>
          {session?.kind !== 'vendor' ? (
            <Pressable
              onPress={() => toggleFavorite(vendor.id)}
              hitSlop={10}
              accessibilityLabel={saved ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
            >
              <Ionicons name={saved ? 'heart' : 'heart-outline'} size={22} color={saved ? colors.burgundy : colors.textMuted} />
            </Pressable>
          ) : null}
        </Row>
        <T variant="caption" color={colors.textMuted} numberOfLines={2}>
          {vendor.short}
        </T>
        <Row gap={6}>
          <Stars value={rating} size={13} />
          <T variant="caption" style={{ fontWeight: '600' }}>
            {formatRating(rating)}
          </T>
          <T variant="caption" color={colors.textMuted}>
            ({ar(count)} تقييم)
          </T>
        </Row>
        <Row gap={space.sm} style={{ flexWrap: 'wrap' }}>
          {distance !== undefined ? <Badge icon="location" tone="grey" label={formatKm(distance)} /> : null}
          <Badge tone="gold" label={`يبدأ من ${formatPrice(vendor.priceFrom, currency)}`} />
          {vendor.womenOnlyStaff ? <Badge tone="red" icon="woman" label="طاقم نسائي" /> : null}
        </Row>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.md,
  },
  cover: { width: 104, height: 120 },
  body: { flex: 1, gap: 4 },
});
