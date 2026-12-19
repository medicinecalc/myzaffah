import { Children, useState, type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

/**
 * A responsive grid: up to `cols` columns, never narrower than `min` px each.
 * It measures its own width, so it works inside any column of the desktop layout.
 */
export function Grid({ cols, gap = 24, min = 200, children, style }: { cols: number; gap?: number; min?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const [w, setW] = useState(0);
  const n = w ? Math.max(1, Math.min(cols, Math.floor((w + gap) / (min + gap)))) : cols;
  const cell = w ? (w - gap * (n - 1)) / n : undefined;
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap }, style]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      {Children.toArray(children).map((child, i) => (
        <View key={i} style={{ width: cell ?? `${100 / cols - 2}%` }}>
          {child}
        </View>
      ))}
    </View>
  );
}
