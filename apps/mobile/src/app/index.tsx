import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Row, T } from '../components/ui';
import { useStore } from '../state/AppStore';
import { colors, fonts, radius, space } from '../theme';

export default function Welcome() {
  const { session, wedding } = useStore();
  if (session?.kind === 'couple') return <Redirect href={wedding ? '/home' : '/auth/onboarding'} />;
  if (session?.kind === 'vendor') return <Redirect href="/dashboard" />;

  return (
    <LinearGradient colors={[colors.primary, '#163A2F']} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, padding: space.xl, justifyContent: 'space-between' }}>
        <View style={{ alignItems: 'center', marginTop: space.xxl, gap: space.sm }}>
          <View style={styles.logo}>
            <Ionicons name="sparkles" size={34} color={colors.gold} />
          </View>
          <T variant="display" color="#fff" style={{ fontFamily: fonts.bold, letterSpacing: 0.5 }}>
            myzaffah
          </T>
          <T variant="heading" color={colors.goldSoft} center>
            كل تفاصيل فرحكم في مكان واحد
          </T>
          <T color="rgba(255,255,255,0.75)" center style={{ maxWidth: 320 }}>
            قاعات، مصورات، زفات، زهور وكل ما تحتاجونه لليلة العمر، مع قائمة مهام وميزانية وضيوف.
          </T>
        </View>

        <View style={{ gap: space.md }}>
          <RoleCard
            icon="heart"
            title="أخطط لفرحي"
            body="للعرسان وعائلاتهم: ابحثوا عن مقدمي الخدمات وخططوا لكل مناسبة"
            onPress={() => router.push('/auth/couple-login')}
          />
          <RoleCard
            icon="storefront"
            title="أنا مقدم خدمة"
            body="دخول خاص بمقدمي الخدمات: صفحتكم، طلبات العرسان، والتقييمات"
            onPress={() => router.push('/auth/vendor-login')}
            subtle
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

function RoleCard({ icon, title, body, onPress, subtle }: { icon: 'heart' | 'storefront'; title: string; body: string; onPress: () => void; subtle?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.role, subtle && styles.roleSubtle, pressed && { opacity: 0.9 }]}
    >
      <Row gap={space.md}>
        <View style={[styles.roleIcon, subtle && { backgroundColor: 'rgba(255,255,255,0.12)' }]}>
          <Ionicons name={icon} size={22} color={subtle ? colors.goldSoft : colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <T variant="heading" color={subtle ? '#fff' : colors.text}>
            {title}
          </T>
          <T variant="caption" color={subtle ? 'rgba(255,255,255,0.75)' : colors.textMuted}>
            {body}
          </T>
        </View>
        <Ionicons name="chevron-back" size={20} color={subtle ? '#fff' : colors.textMuted} />
      </Row>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  logo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.sm,
  },
  role: { backgroundColor: colors.bg, borderRadius: radius.lg, padding: space.lg },
  roleSubtle: { backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(255,255,255,0.35)' },
  roleIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
});
