import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { REGIONS, citiesIn, regionById, type RegionId } from '../data/regions';
import { isRTL, t } from '../lib/i18n';
import { useWide } from '../lib/layout';
import { useStore } from '../state/AppStore';
import { colors, fonts, shadow } from '../theme';
import { T } from './ui';

type Box = { x: number; y: number; w: number; h: number };

/**
 * Country and city picker at the top of the app.
 * On a computer: a drop-down of countries, each opening a side menu of its cities.
 * On a phone: a sheet where tapping a country shows its cities.
 * Choosing a city in another country also switches to that country's currency.
 */
export function LocationPicker({ dark }: { dark?: boolean }) {
  const { region, city, setCity } = useStore();
  const wide = useWide();
  const { width } = useWindowDimensions();
  const anchor = useRef<{ measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void }>(null);
  const [box, setBox] = useState<Box | null>(null);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState<RegionId>(region);
  const fg = dark ? '#FAF6EE' : colors.text;

  const show = () => {
    setHover(region);
    anchor.current?.measureInWindow((x: number, y: number, w: number, h: number) => {
      setBox({ x, y, w, h });
      setOpen(true);
    });
  };
  const choose = (id: string) => {
    setCity(id);
    setOpen(false);
  };

  // The side menu opens toward the middle of the screen so it never runs off the edge.
  const LIST_W = 210;
  const SIDE_W = 190;
  const towardLeft = box ? box.x + box.w / 2 > width / 2 : false;
  const listLeft = box ? (towardLeft ? box.x + box.w - LIST_W : box.x) : 0;
  // The side menu lines up with the country under the pointer, without running past the list's end.
  const ROW_H = 42;
  const hoverIndex = REGIONS.findIndex((r) => r.id === hover);
  const sideTop = -1 + Math.max(0, Math.min(hoverIndex, REGIONS.length - citiesIn(hover).length)) * ROW_H;

  return (
    <>
      <View ref={anchor as never} collapsable={false}>
        <Pressable onPress={show} style={[styles.pill, dark && styles.pillDark]} accessibilityRole="button" accessibilityLabel={t('الدولة والمدينة')}>
          <Ionicons name="location-outline" size={15} color={dark ? colors.goldLight : colors.gold} />
          <T variant="label" color={fg} style={{ fontSize: 13 }} numberOfLines={1}>
            {wide ? `${t(city.name)}${t('، ')}${t(regionById(region).name)}` : t(city.name)}
          </T>
          <Ionicons name="chevron-down" size={12} color={dark ? colors.onPrimaryMuted : colors.textMuted} />
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        {wide && box ? (
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} accessibilityLabel={t('إغلاق القائمة')}>
            <View style={[styles.list, { top: box.y + box.h + 6, left: listLeft, width: LIST_W }]}>
              <T variant="caption" weight="bold" color={colors.goldText} style={styles.head}>
                {t('الدولة')}
              </T>
              {REGIONS.map((r) => {
                const on = hover === r.id;
                return (
                  <Pressable
                    key={r.id}
                    onHoverIn={() => setHover(r.id)}
                    onPress={() => setHover(r.id)}
                    style={[styles.row, on && { backgroundColor: colors.primarySoft }]}
                    accessibilityRole="menuitem"
                    accessibilityState={{ expanded: on }}
                  >
                    <T variant="label" style={{ flex: 1, fontSize: 14.5, fontFamily: r.id === region ? fonts.semibold : fonts.medium }} color={on ? colors.primary : colors.text}>
                      {t(r.name)}
                    </T>
                    <Ionicons name={towardLeft !== isRTL() ? 'chevron-back' : 'chevron-forward'} size={14} color={colors.textMuted} />
                  </Pressable>
                );
              })}
              <View style={[styles.side, { width: SIDE_W, top: sideTop }, towardLeft ? { right: LIST_W - 4 } : { left: LIST_W - 4 }]}>
                <T variant="caption" weight="bold" color={colors.goldText} style={styles.head}>
                  {t('المدينة')}
                </T>
                {citiesIn(hover).map((c) => {
                  const on = c.id === city.id;
                  return (
                    <Pressable key={c.id} onPress={() => choose(c.id)} style={(st) => [styles.row, (on || (st as { hovered?: boolean }).hovered) && { backgroundColor: on ? colors.primary : colors.surfaceAlt }]} accessibilityRole="menuitem">
                      <T variant="label" style={{ flex: 1, fontSize: 14.5 }} color={on ? '#FAF6EE' : colors.text}>
                        {t(c.name)}
                      </T>
                      {on ? <Ionicons name="checkmark" size={16} color="#FAF6EE" /> : null}
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </Pressable>
        ) : (
          <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
            <Pressable style={styles.sheet} onPress={() => {}}>
              <T variant="section">{t('الدولة والمدينة')}</T>
              <T variant="caption" color={colors.textMuted}>
                {t('نعرض لكم مقدمي الخدمات حول المدينة التي تختارونها. تتغير العملة عند تغيير الدولة.')}
              </T>
              <ScrollView style={{ maxHeight: 460 }} contentContainerStyle={{ gap: 8, paddingTop: 6 }}>
                {REGIONS.map((r) => {
                  const on = hover === r.id;
                  return (
                    <View key={r.id} style={[styles.country, on && { borderColor: colors.primary }]}>
                      <Pressable onPress={() => setHover(r.id)} style={styles.countryRow} accessibilityRole="button" accessibilityState={{ expanded: on }}>
                        <T variant="label" style={{ flex: 1, fontSize: 15, fontFamily: r.id === region ? fonts.semibold : fonts.medium }}>
                          {t(r.name)}
                        </T>
                        <Ionicons name={on ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textMuted} />
                      </Pressable>
                      {on ? (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 14, paddingBottom: 14 }}>
                          {citiesIn(r.id).map((c) => {
                            const sel = c.id === city.id;
                            return (
                              <Pressable key={c.id} onPress={() => choose(c.id)} style={[styles.cityChip, sel && { backgroundColor: colors.primary, borderColor: colors.primary }]} accessibilityRole="button" accessibilityState={{ selected: sel }}>
                                <Ionicons name="location" size={13} color={sel ? colors.goldLight : colors.gold} />
                                <T variant="label" color={sel ? '#fff' : colors.text} style={{ fontSize: 14 }}>
                                  {t(c.name)}
                                </T>
                              </Pressable>
                            );
                          })}
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </ScrollView>
            </Pressable>
          </Pressable>
        )}
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  pill: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 34, paddingHorizontal: 11, borderRadius: 17, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, maxWidth: 220 },
  pillDark: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(231,201,138,0.35)' },
  list: { position: 'absolute', backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.borderStrong, paddingVertical: 8, ...shadow, shadowOpacity: 0.15, shadowRadius: 24 },
  side: { position: 'absolute', top: -1, backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.borderStrong, paddingVertical: 8, ...shadow, shadowOpacity: 0.15, shadowRadius: 24 },
  head: { paddingHorizontal: 16, paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 42, paddingHorizontal: 16, marginHorizontal: 6, borderRadius: 10 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,20,18,0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 440, backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32, gap: 6 },
  country: { backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  countryRow: { flexDirection: 'row', alignItems: 'center', minHeight: 50, paddingHorizontal: 16 },
  cityChip: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 38, paddingHorizontal: 14, borderRadius: 19, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.bg },
});
