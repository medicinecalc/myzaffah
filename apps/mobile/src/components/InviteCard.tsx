import { Image, StyleSheet, View } from 'react-native';
import { INVITE_STYLES, type Invitation } from '../data/planning';
import { fonts } from '../theme';
import { T } from './ui';

/** The invitation card as it appears on screen: the same layout as the downloaded picture. */
export function InviteCard({ inv, date, width = 300 }: { inv: Invitation; date: string; width?: number }) {
  const s = INVITE_STYLES.find((x) => x.id === inv.style) ?? INVITE_STYLES[0];
  const k = width / 300;
  return (
    <View style={{ width, height: width * 1.407, backgroundColor: s.bg, borderRadius: 12 * k, padding: 26 * k, paddingBottom: 22 * k, paddingTop: 40 * k }}>
      <View style={[styles.arch, { backgroundColor: s.card, borderColor: s.frame, borderTopLeftRadius: 130 * k, borderTopRightRadius: 130 * k }]}>
        <View style={[styles.inner, { borderColor: s.frame, borderTopLeftRadius: 120 * k, borderTopRightRadius: 120 * k }]}>
          {inv.photoUri ? (
            <View style={{ width: 76 * k, height: 76 * k, borderRadius: 38 * k, borderWidth: 2, borderColor: s.frame, overflow: 'hidden', marginBottom: 6 * k }}>
              <Image source={{ uri: inv.photoUri }} style={{ width: '100%', height: '100%' }} />
            </View>
          ) : (
            <T style={{ fontFamily: fonts.display, fontSize: 12 * k, lineHeight: 20 * k }} color={s.accent}>
              بسم الله الرحمن الرحيم
            </T>
          )}
          <T center style={{ fontFamily: fonts.display, fontSize: 11 * k, lineHeight: 18 * k, opacity: 0.85 }} color={s.ink} numberOfLines={2}>
            {inv.hosts}
          </T>
          <T center style={{ fontFamily: fonts.display, fontSize: 10.5 * k, lineHeight: 18 * k, opacity: 0.85 }} color={s.ink}>
            يتشرفون بدعوتكم لحضور حفل زفاف
          </T>
          <T center style={{ fontFamily: fonts.calligraphy, fontSize: 26 * k, lineHeight: 44 * k, marginTop: 4 * k }} color={s.ink} numberOfLines={2}>
            {inv.names}
          </T>
          <View style={{ width: 90 * k, height: 1.5, backgroundColor: s.accent, marginVertical: 6 * k }} />
          <T center style={{ fontFamily: fonts.display, fontSize: 13 * k, lineHeight: 22 * k }} color={s.ink}>
            {date}
          </T>
          <T center style={{ fontFamily: fonts.display, fontSize: 11.5 * k, lineHeight: 20 * k, opacity: 0.9 }} color={s.ink} numberOfLines={2}>
            {inv.venue}
          </T>
          <T center style={{ fontFamily: fonts.display, fontSize: 10.5 * k, lineHeight: 18 * k, marginTop: 8 * k }} color={s.accent} numberOfLines={2}>
            {inv.message}
          </T>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  arch: { flex: 1, borderWidth: 2, padding: 6, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 },
  inner: { flex: 1, borderWidth: 0.8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10 },
});
