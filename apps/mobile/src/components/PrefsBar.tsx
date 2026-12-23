import { Ionicons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { CURRENCIES, currencyName, currencySymbol } from '../lib/currency';
import { LANGUAGES, t } from '../lib/i18n';
import { useStore } from '../state/AppStore';
import { useWide } from '../lib/layout';
import { colors, fonts } from '../theme';
import { T } from './ui';
import { LocationPicker } from './LocationPicker';

/**
 * Country and city, language and currency pickers shown at the top of the app.
 * Prices everywhere convert to the chosen currency; picking a country resets it to that country's own.
 */
const MENU_W = 180;

export function PrefsBar({ dark, location = true }: { dark?: boolean; location?: boolean }) {
  const { language, currency, setLanguage, setCurrency } = useStore();
  const [open, setOpen] = useState<'lang' | 'cur' | null>(null);
  const wide = useWide();
  const fg = dark ? '#FAF6EE' : colors.text;
  // The button names the language a visitor is most likely looking for: English on the Arabic site,
  // Arabic on the English and French sites. It opens a small menu with all three languages.
  const langLabel = language === 'ar' ? 'English' : 'العربية';
  const langBtn = useRef<{ measureInWindow: (cb: (x: number, y: number, w: number, h: number) => void) => void }>(null);
  const [anchor, setAnchor] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  // Open the menu straight away, then place it under the button once its position is known.
  // If the position can't be read, the menu still opens near the top of the screen.
  const openLang = () => {
    setAnchor(null);
    setOpen('lang');
    try {
      langBtn.current?.measureInWindow((x: number, y: number, w: number, h: number) => {
        if ([x, y, w, h].every(Number.isFinite) && w > 0) setAnchor({ x, y, w, h });
      });
    } catch {
      // keep the fallback position
    }
  };

  return (
    <View style={{ flexDirection: 'row', gap: 8, flexShrink: 1 }}>
      {location ? <LocationPicker dark={dark} /> : null}
      <Pressable ref={langBtn as never} onPress={openLang} style={[styles.pill, dark && styles.pillDark]} accessibilityRole="button" accessibilityLabel={t('اللغة')}>
        <Ionicons name="globe-outline" size={15} color={dark ? colors.goldLight : colors.gold} />
        <T variant="label" color={fg} style={{ fontSize: 13 }}>
          {langLabel}
        </T>
        <Ionicons name="chevron-down" size={12} color={dark ? colors.onPrimaryMuted : colors.textMuted} />
      </Pressable>
      <Pressable onPress={() => setOpen('cur')} style={[styles.pill, dark && styles.pillDark]} accessibilityRole="button" accessibilityLabel={t('العملة')}>
        <Ionicons name="cash-outline" size={15} color={dark ? colors.goldLight : colors.gold} />
        <T variant="label" color={fg} style={{ fontSize: 13 }}>
          {currencySymbol()}
        </T>
        <Ionicons name="chevron-down" size={12} color={dark ? colors.onPrimaryMuted : colors.textMuted} />
      </Pressable>

      <Modal visible={open === 'lang'} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(null)}>
          <View
            style={[
              styles.menu,
              anchor
                ? { top: anchor.y + anchor.h + 6, left: Math.max(8, Math.min(anchor.x + anchor.w - MENU_W, anchor.x)) }
                : { top: 60, left: '50%', marginLeft: -MENU_W / 2 },
            ]}
          >
            {LANGUAGES.map((l) => {
              const on = language === l.id;
              return (
                <Pressable
                  key={l.id}
                  onPress={() => {
                    setOpen(null);
                    setLanguage(l.id);
                  }}
                  style={(state) => [styles.menuItem, (on || (state as { hovered?: boolean }).hovered) && { backgroundColor: colors.primarySoft }]}
                  accessibilityRole="menuitem"
                  accessibilityState={{ selected: on }}
                >
                  <T variant="label" style={{ flex: 1, fontSize: 14.5, fontFamily: on ? fonts.semibold : fonts.medium }} color={on ? colors.primary : colors.text}>
                    {l.label}
                  </T>
                  {on ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={open === 'cur'} transparent animationType="fade" onRequestClose={() => setOpen(null)}>
        <Pressable style={[styles.backdrop, wide && { justifyContent: 'center' }]} onPress={() => setOpen(null)}>
          <Pressable style={[styles.sheet, wide && { borderRadius: 24 }]} onPress={() => {}}>
            <T variant="section">{open === 'lang' ? t('اللغة') : t('العملة')}</T>
            {open === 'cur' ? (
              <T variant="caption" color={colors.textMuted}>
                {t('تتحول كل الأسعار في التطبيق إلى العملة التي تختارونها. عند اختيار الدولة تعود العملة إلى عملتها.')}
              </T>
            ) : null}
            <View style={{ gap: 8, marginTop: 6 }}>
              {open === 'lang'
                ? LANGUAGES.map((l) => (
                    <Option
                      key={l.id}
                      label={l.label}
                      selected={language === l.id}
                      onPress={() => {
                        setOpen(null);
                        setLanguage(l.id);
                      }}
                    />
                  ))
                : CURRENCIES.map((c) => (
                    <Option
                      key={c.code}
                      label={currencyName(c.code)}
                      hint={currencySymbol(c.code)}
                      selected={currency === c.code}
                      onPress={() => {
                        setCurrency(c.code);
                        setOpen(null);
                      }}
                    />
                  ))}
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function Option({ label, hint, selected, onPress }: { label: string; hint?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.option, selected && styles.optionOn]} accessibilityRole="radio" accessibilityState={{ selected }}>
      <T variant="label" style={{ flex: 1, fontSize: 15, fontFamily: selected ? fonts.semibold : fonts.medium }} color={selected ? colors.primary : colors.text}>
        {label}
      </T>
      {hint ? (
        <T variant="caption" color={colors.textMuted}>
          {hint}
        </T>
      ) : null}
      {selected ? <Ionicons name="checkmark-circle" size={20} color={colors.primary} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: 11,
    borderRadius: 17,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  pillDark: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(231,201,138,0.35)' },
  menu: {
    position: 'absolute',
    width: MENU_W,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 6,
    gap: 2,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 42, paddingHorizontal: 12, borderRadius: 10 },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,20,18,0.45)', justifyContent: 'flex-end', alignItems: 'center' },
  sheet: { width: '100%', maxWidth: 440, backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 32, gap: 6 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 50, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  optionOn: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
});
