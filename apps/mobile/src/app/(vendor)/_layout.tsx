import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';

/** Vendor screens. Only reachable through the separate vendor login. */
export default function VendorTabs() {
  const { session } = useStore();
  if (session?.kind !== 'vendor') return <Redirect href="/" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.burgundy,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11, lineHeight: 16 },
        tabBarItemStyle: { paddingTop: 4 },
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border, minHeight: 60 },
      }}
    >
      <Tabs.Screen name="dashboard" options={{ title: 'الرئيسية', tabBarIcon: ({ color, size }) => <Ionicons name="grid" color={color as string} size={size} /> }} />
      <Tabs.Screen name="leads" options={{ title: 'الطلبات', tabBarIcon: ({ color, size }) => <Ionicons name="chatbubbles" color={color as string} size={size} /> }} />
      <Tabs.Screen name="storefront" options={{ title: 'صفحتي', tabBarIcon: ({ color, size }) => <Ionicons name="storefront" color={color as string} size={size} /> }} />
      <Tabs.Screen name="vendor-reviews" options={{ title: 'التقييمات', tabBarIcon: ({ color, size }) => <Ionicons name="star" color={color as string} size={size} /> }} />
    </Tabs>
  );
}
