import { View } from 'react-native';
import Svg, { Circle, Defs, G, LinearGradient, Path, Polygon, RadialGradient, Stop } from 'react-native-svg';
import { colors, fonts } from '../theme';
import { T } from './ui';

/**
 * The myzaffah mark: a Moroccan horseshoe arch in gold with a zellige star inside
 * and a pearl (al-dana) at its crown. Works on light and dark backgrounds.
 */
export function LogoMark({ size = 40, dark }: { size?: number; dark?: boolean }) {
  const ink = dark ? '#FAF6EE' : colors.primary;
  return (
    <Svg width={size} height={size * 1.15} viewBox="0 0 100 115" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Defs>
        <LinearGradient id="lg-gold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#E7C98A" />
          <Stop offset="1" stopColor="#A87A2E" />
        </LinearGradient>
        <RadialGradient id="lg-pearl" cx="0.38" cy="0.32" r="0.7">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.6" stopColor="#F1E7D6" />
          <Stop offset="1" stopColor="#CDB98F" />
        </RadialGradient>
      </Defs>
      {/* Horseshoe arch */}
      <Path d="M18 112 V58 C18 30 32 16 50 16 C68 16 82 30 82 58 V112" fill="none" stroke="url(#lg-gold)" strokeWidth={7} strokeLinecap="round" />
      <Path d="M30 112 V62 C30 42 38 31 50 31 C62 31 70 42 70 62 V112" fill={dark ? 'rgba(255,255,255,0.06)' : colors.royalSoft} stroke={ink} strokeWidth={2.5} />
      {/* Zellige star */}
      <G transform="translate(50 74)">
        <Polygon points="0,-15 4.3,-10.4 10.6,-10.6 10.4,-4.3 15,0 10.4,4.3 10.6,10.6 4.3,10.4 0,15 -4.3,10.4 -10.6,10.6 -10.4,4.3 -15,0 -10.4,-4.3 -10.6,-10.6 -4.3,-10.4" fill={colors.royal} />
        <Polygon points="0,-8 2.3,-5.6 5.7,-5.7 5.6,-2.3 8,0 5.6,2.3 5.7,5.7 2.3,5.6 0,8 -2.3,5.6 -5.7,5.7 -5.6,2.3 -8,0 -5.6,-2.3 -5.7,-5.7 -2.3,-5.6" fill="url(#lg-gold)" />
        <Circle r={2.6} fill={colors.crimson} />
      </G>
      {/* The pearl */}
      <Circle cx={50} cy={10} r={8.5} fill="url(#lg-pearl)" stroke="#B4873A" strokeWidth={1.2} />
    </Svg>
  );
}

/** Mark plus the Latin wordmark, used in headers and footers. */
export function Logo({ size = 30, dark }: { size?: number; dark?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, direction: 'ltr' } as never}>
      <LogoMark size={size * 1.05} dark={dark} />
      <View>
        <T style={{ fontFamily: fonts.display, fontSize: size, lineHeight: size * 1.3, writingDirection: 'ltr' }} color={dark ? '#FAF6EE' : colors.primary}>
          myzaffah
        </T>
        <View style={{ height: 2, width: size * 1.5, backgroundColor: colors.gold, marginTop: -2 }} />
      </View>
    </View>
  );
}
