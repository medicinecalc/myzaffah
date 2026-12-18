import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Pattern as SvgPattern, Rect, Text as SvgText } from 'react-native-svg';
import { colors, fonts } from '../theme';

/** The brand's gold 8-point star pattern, laid over deep green areas. */
export function StarPattern({ id, opacity = 0.13, size = 48 }: { id: string; opacity?: number; size?: number }) {
  const q = size * 0.21;
  const s = size - 2 * q;
  const c = size / 2;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%">
        <Defs>
          <SvgPattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
            <G fill="none" stroke="#D9B26A" strokeWidth={1}>
              <Rect x={q} y={q} width={s} height={s} />
              <Rect x={q} y={q} width={s} height={s} transform={`rotate(45 ${c} ${c})`} />
              <Circle cx={c} cy={c} r={size * 0.09} />
            </G>
          </SvgPattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Circular progress ring with a big number in the middle (vendor free bookings). */
export function Ring({ value, max, size = 92, label, sub }: { value: number; max: number; size?: number; label: string; sub: string }) {
  const r = size / 2 - 8;
  const len = 2 * Math.PI * r;
  const done = Math.min(1, value / max) * len;
  return (
    <Svg width={size} height={size} accessibilityLabel={`${label} ${sub}`}>
      <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={colors.goldTrack} strokeWidth={9} />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={colors.gold}
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray={`${done} ${len}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <SvgText x={size / 2} y={size / 2 - 1} textAnchor="middle" fontFamily={fonts.display} fontSize={24} fill={colors.text}>
        {label}
      </SvgText>
      <SvgText x={size / 2} y={size / 2 + 17} textAnchor="middle" fontFamily={fonts.regular} fontSize={11} fill={colors.textMuted}>
        {sub}
      </SvgText>
    </Svg>
  );
}
