import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';

export default function CoupleTabs() {
  const { session } = useStore();
  if (session?.kind !== 'couple') return <Redirect href="/" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 16 },
        tabBarItemStyle: { paddingTop: 4 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, minHeight: 60 },
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'الرئيسية', tabBarIcon: ({ color, size }) => <Ionicons name="home" color={color as string} size={size} /> }} />
      <Tabs.Screen name="favorites" options={{ title: 'المفضلة', tabBarIcon: ({ color, size }) => <Ionicons name="heart" color={color as string} size={size} /> }} />
      <Tabs.Screen name="planning" options={{ title: 'التخطيط', tabBarIcon: ({ color, size }) => <Ionicons name="list" color={color as string} size={size} /> }} />
      <Tabs.Screen name="account" options={{ title: 'حسابي', tabBarIcon: ({ color, size }) => <Ionicons name="person" color={color as string} size={size} /> }} />
    </Tabs>
  );
}
