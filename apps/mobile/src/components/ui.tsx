import { backIcon, t, writingDirection } from '../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ar, formatRating } from '../lib/format';
import { colors, fonts, radius, shadow, space, tints } from '../theme';
import { column, useWide } from '../lib/layout';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/* ---------- Text ---------- */

type Variant = 'hero' | 'display' | 'title' | 'section' | 'heading' | 'body' | 'label' | 'caption' | 'calligraphy';

const variantStyle: Record<Variant, TextStyle> = {
  hero: { fontFamily: fonts.display, fontSize: 44, lineHeight: 56 },
  display: { fontFamily: fonts.display, fontSize: 32, lineHeight: 44 },
  title: { fontFamily: fonts.display, fontSize: 27, lineHeight: 38 },
  section: { fontFamily: fonts.display, fontSize: 22, lineHeight: 32 },
  heading: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 26 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 26 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 21 },
  caption: { fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 19 },
  calligraphy: { fontFamily: fonts.calligraphy, fontSize: 34, lineHeight: 52 },
};

export function T({
  variant = 'body',
  color = colors.text,
  center,
  weight,
  style,
  ...rest
}: TextProps & { variant?: Variant; color?: string; center?: boolean; weight?: 'medium' | 'semibold' | 'bold' }) {
  return (
    <Text
      {...rest}
      style={[
        variantStyle[variant],
        { color },
        weight && { fontFamily: fonts[weight] },
        center && { textAlign: 'center' },
        style,
      ]}
    />
  );
}

/* ---------- Layout ---------- */

export function Screen({
  children,
  scroll = true,
  padded = true,
  style,
  edges = ['top'],
  footer,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  style?: StyleProp<ViewStyle>;
  edges?: ('top' | 'bottom')[];
  footer?: ReactNode;
}) {
  const wide = useWide();
  const inner = padded ? { paddingHorizontal: space.xl, paddingTop: wide ? 32 : space.lg, gap: 22 } : undefined;
  // On the desktop website, phone-style screens sit in a centred column under the site menu.
  const col = wide ? column : undefined;
  return (
    <SafeAreaView edges={edges} style={styles.screen}>
      {scroll ? (
        <ScrollView contentContainerStyle={[col, inner, { paddingBottom: wide ? 80 : 40 }, style]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, col, inner, style]}>{children}</View>
      )}
      {footer}
    </SafeAreaView>
  );
}

export function Row({ children, gap = space.sm, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function Card({ children, style, raised }: { children: ReactNode; style?: StyleProp<ViewStyle>; raised?: boolean }) {
  return <View style={[styles.card, raised && shadow, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
      <T variant="section">{title}</T>
      {action ? (
        <Pressable onPress={onAction} hitSlop={8} disabled={!onAction}>
          <T variant="label" color={colors.goldText}>
            {action}
          </T>
        </Pressable>
      ) : null}
    </Row>
  );
}

/* ---------- Round icon button and page header (back arrow points right in RTL) ---------- */

export function RoundButton({
  icon,
  onPress,
  label,
  color = colors.text,
  translucent,
  size = 40,
}: {
  icon: IconName;
  onPress?: () => void;
  label: string;
  color?: string;
  translucent?: boolean;
  size?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.round,
        { width: size, height: size, borderRadius: size / 2 },
        translucent ? { backgroundColor: 'rgba(255,255,255,0.94)', borderWidth: 0 } : null,
      ]}
    >
      <Ionicons name={icon} size={size * 0.45} color={color} />
    </Pressable>
  );
}

export function Header({ title, subtitle, onBack, right }: { title: string; subtitle?: string; onBack?: () => void; right?: ReactNode }) {
  return (
    <Row gap={space.md} style={styles.header}>
      {onBack ? <RoundButton icon={backIcon()} label={t('رجوع')} onPress={onBack} /> : null}
      <View style={{ flex: 1 }}>
        <T variant="title" numberOfLines={1}>
          {title}
        </T>
        {subtitle ? (
          <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
    </Row>
  );
}

/* ---------- Buttons ---------- */

type ButtonKind = 'primary' | 'gold' | 'outline' | 'outlineLight' | 'ghost' | 'danger' | 'dashed';

export function Button({
  title,
  onPress,
  kind = 'primary',
  icon,
  disabled,
  loading,
  small,
  style,
}: {
  title: string;
  onPress?: () => void;
  kind?: ButtonKind;
  icon?: IconName;
  disabled?: boolean;
  loading?: boolean;
  small?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const p = {
    primary: { bg: colors.primary, fg: '#fff', border: colors.primary },
    gold: { bg: colors.gold, fg: '#1B1408', border: colors.gold },
    outline: { bg: colors.surface, fg: colors.primary, border: colors.primary },
    outlineLight: { bg: 'transparent', fg: '#FAF6EE', border: 'rgba(250,246,238,0.5)' },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.surface, fg: colors.danger, border: colors.danger },
    dashed: { bg: '#FBF5EA', fg: colors.goldText, border: colors.gold },
  }[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        small && { minHeight: 42, borderRadius: 12 },
        { backgroundColor: p.bg, borderColor: p.border, opacity: disabled ? 0.45 : pressed ? 0.88 : 1 },
        kind === 'dashed' && { borderStyle: 'dashed' },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={p.fg} /> : icon ? <Ionicons name={icon} size={18} color={p.fg} /> : null}
      <T variant="label" color={p.fg} style={{ fontFamily: fonts.semibold, fontSize: small ? 14 : 16 }}>
        {title}
      </T>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon, square }: { label: string; selected?: boolean; onPress?: () => void; icon?: IconName; square?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={[
        styles.chip,
        square && { borderRadius: 10, flex: 1, justifyContent: 'center', backgroundColor: selected ? colors.primary : colors.bg },
        selected && { backgroundColor: colors.primary, borderColor: colors.primary },
      ]}
    >
      {icon ? <Ionicons name={icon} size={14} color={selected ? '#fff' : colors.primary} /> : null}
      <T variant="label" color={selected ? '#fff' : colors.text} style={{ fontSize: 13 }}>
        {label}
      </T>
    </Pressable>
  );
}

export function Checkbox({ checked, onPress, label }: { checked: boolean; onPress: () => void; label: ReactNode }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="checkbox" accessibilityState={{ checked }} style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
      <View style={[styles.checkbox, checked && { backgroundColor: colors.primary, borderColor: colors.primary }]}>
        {checked ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
      </View>
      <View style={{ flex: 1 }}>{typeof label === 'string' ? <T style={{ fontSize: 14 }}>{label}</T> : label}</View>
    </Pressable>
  );
}

/* ---------- Inputs ---------- */

export function Field({ label, hint, style, ...rest }: TextInputProps & { label?: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <T variant="label">{label}</T> : null}
      <TextInput
        placeholderTextColor={colors.textMuted}
        {...rest}
        style={[styles.input, { writingDirection: writingDirection() }, rest.multiline && { minHeight: 104, textAlignVertical: 'top', paddingTop: 12 }, style]}
      />
      {hint ? (
        <T variant="caption" color={colors.textMuted}>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

export function SearchBar({ value, onChangeText, placeholder }: { value: string; onChangeText: (t: string) => void; placeholder: string }) {
  return (
    <View style={[styles.search, shadow]}>
      <Ionicons name="search" size={18} color={colors.textMuted} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        accessibilityLabel={t('بحث')}
        style={[styles.searchInput, { writingDirection: writingDirection() }]}
      />
    </View>
  );
}

/* ---------- Photos ---------- */

/**
 * A photo, or a soft tinted placeholder with a small icon until real photos arrive.
 * `arch` gives the signature arch top (from Arabic doorways).
 */
export function Photo({
  uri,
  seed = 0,
  icon = 'image-outline',
  label,
  arch,
  rounded = radius.md,
  video,
  style,
}: {
  uri?: string;
  seed?: number;
  icon?: IconName;
  label?: string;
  arch?: boolean;
  rounded?: number;
  video?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [bg, fg] = tints[Math.abs(seed) % tints.length];
  const flat = StyleSheet.flatten(style) ?? {};
  const w = typeof flat.width === 'number' ? flat.width : 0;
  const shape: ViewStyle = arch
    ? { borderTopLeftRadius: 999, borderTopRightRadius: 999, borderBottomLeftRadius: rounded, borderBottomRightRadius: rounded }
    : { borderRadius: rounded };
  return (
    <View style={[{ overflow: 'hidden', backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, shape, style]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
      ) : (
        <View style={{ alignItems: 'center', gap: 4, opacity: 0.85 }}>
          <Ionicons name={icon} size={w && w < 90 ? 20 : 30} color={fg} />
          {label ? (
            <T variant="caption" color={fg} style={{ fontSize: 11.5 }}>
              {label}
            </T>
          ) : null}
        </View>
      )}
      {video ? (
        <View style={styles.play}>
          <Ionicons name="play" size={18} color="#fff" />
        </View>
      ) : null}
    </View>
  );
}

/** Arch photo inside a thin gold outline, as on the welcome screen and countdown card. */
export function ArchFrame({ width, height, uri, seed, label, dark }: { width: number; height: number; uri?: string; seed?: number; label?: string; dark?: boolean }) {
  const pad = width > 120 ? 8 : 5;
  return (
    <View style={{ width, height, padding: pad, borderWidth: 1.5, borderColor: colors.gold, borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2, borderBottomLeftRadius: 12, borderBottomRightRadius: 12 }}>
      {dark && !uri ? (
        <View style={{ flex: 1, backgroundColor: colors.primaryMid, borderTopLeftRadius: width, borderTopRightRadius: width, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="sparkles-outline" size={26} color={colors.goldLight} />
        </View>
      ) : (
        <Photo uri={uri} seed={seed} label={label} arch rounded={8} style={{ flex: 1 }} />
      )}
    </View>
  );
}

/* ---------- Rating, tags, progress ---------- */

export function Rating({ value, count, size = 14, extra }: { value: number; count?: number; size?: number; extra?: string }) {
  // A vendor with no reviews yet is shown as new rather than with a zero rating.
  if (count === 0) {
    return (
      <Row gap={4}>
        <Ionicons name="sparkles" size={size + 1} color={colors.gold} />
        <T variant="label" weight="bold" style={{ fontSize: size }}>
          {t('جديد')}
        </T>
        {extra ? (
          <T variant="caption" color={colors.textMuted} style={{ fontSize: size - 1.5 }}>
            · {extra}
          </T>
        ) : null}
      </Row>
    );
  }
  return (
    <Row gap={4}>
      <Ionicons name="star" size={size + 2} color={colors.gold} />
      <T variant="label" weight="bold" style={{ fontSize: size }}>
        {formatRating(value)}
      </T>
      {count !== undefined ? (
        <T variant="caption" color={colors.textMuted} style={{ fontSize: size - 1.5 }}>
          ({ar(count)}){extra ? ` · ${extra}` : ''}
        </T>
      ) : null}
    </Row>
  );
}

export function Stars({ value, size = 14, onChange }: { value: number; size?: number; onChange?: (v: number) => void }) {
  return (
    <Row gap={2}>
      {[1, 2, 3, 4, 5].map((i) => {
        const name: IconName = value >= i ? 'star' : value >= i - 0.5 ? 'star-half' : 'star';
        const color = value >= i - 0.5 ? colors.gold : '#D9D0C2';
        const star = <Ionicons name={name} size={size} color={color} />;
        return onChange ? (
          <Pressable key={i} onPress={() => onChange(i)} hitSlop={6} accessibilityLabel={t('{0} نجوم', { 0: ar(i) })}>
            {star}
          </Pressable>
        ) : (
          <View key={i}>{star}</View>
        );
      })}
    </Row>
  );
}

export function Tag({ label, tone = 'green', icon }: { label: string; tone?: 'green' | 'gold' | 'rose' | 'grey' | 'pink' | 'royal' | 'crimson'; icon?: IconName }) {
  const p = {
    green: [colors.primarySoft, colors.primary],
    gold: [colors.goldSoft, '#7A5A22'],
    rose: [colors.roseSoft, colors.rose],
    pink: ['#F0DCE0', '#7A3A47'],
    grey: [colors.surfaceAlt, colors.textMuted],
    royal: [colors.royalSoft, colors.royal],
    crimson: [colors.crimsonSoft, colors.crimson],
  }[tone];
  return (
    <Row gap={4} style={{ backgroundColor: p[0], paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, alignSelf: 'flex-start' }}>
      {icon ? <Ionicons name={icon} size={12} color={p[1]} /> : null}
      <T variant="caption" color={p[1]} style={{ fontFamily: fonts.medium, fontSize: 12 }}>
        {label}
      </T>
    </Row>
  );
}

export function Empty({ icon, title, body }: { icon: IconName; title: string; body?: string }) {
  return (
    <View style={{ alignItems: 'center', padding: space.xxl, gap: space.sm }}>
      <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={30} color={colors.gold} />
      </View>
      <T variant="heading" center>
        {title}
      </T>
      {body ? (
        <T center color={colors.textMuted}>
          {body}
        </T>
      ) : null}
    </View>
  );
}

export function Progress({ value, color = colors.gold, track = colors.goldTrack, height = 6 }: { value: number; color?: string; track?: string; height?: number }) {
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: track, overflow: 'hidden' }}>
      <View style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, height: '100%', backgroundColor: color, borderRadius: height / 2 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.lg,
    gap: space.sm,
  },
  header: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.sm, backgroundColor: colors.bg },
  round: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  button: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1.5,
    paddingHorizontal: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
    backgroundColor: colors.surface,
  },
  input: {
    minHeight: 52,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
    paddingHorizontal: space.lg,
    paddingVertical: 10,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    height: 52,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  searchInput: { flex: 1, height: 50, fontFamily: fonts.regular, fontSize: 15, color: colors.text },
  play: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
});

/* ---------- Page title and segmented control ---------- */

export function PageTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <Row style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="title">{title}</T>
        {subtitle ? (
          <T color={colors.textMuted} style={{ fontSize: 14, lineHeight: 22 }}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {right}
    </Row>
  );
}

export function Segmented<K extends string>({ value, options, onChange }: { value: K; options: { id: K; label: string; icon?: IconName }[]; onChange: (k: K) => void }) {
  return (
    <View style={segStyles.wrap}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Pressable key={o.id} onPress={() => onChange(o.id)} style={[segStyles.item, on && segStyles.on]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
            {o.icon ? <Ionicons name={o.icon} size={15} color={on ? '#fff' : colors.textMuted} /> : null}
            <T variant="label" color={on ? '#fff' : colors.textMuted} style={{ fontSize: 14, fontFamily: on ? fonts.semibold : fonts.medium }}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

const segStyles = StyleSheet.create({
  wrap: { flexDirection: 'row', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.borderStrong, borderRadius: 14, padding: 4, gap: 4 },
  item: { flex: 1, height: 40, borderRadius: 10, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: colors.primary },
});
