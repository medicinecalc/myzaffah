import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { tabBarOptions } from '../../components/TabBar';
import { useStore } from '../../state/AppStore';
import { colors } from '../../theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (on: IconName, off: IconName) => ({ color, focused, size }: { color: unknown; focused: boolean; size: number }) => (
  <Ionicons name={focused ? on : off} color={color as string} size={size - 2} />
);

/** Vendor screens. Only reachable through the separate vendor login. */
export default function VendorTabs() {
  const { session } = useStore();
  if (session?.kind !== 'vendor') return <Redirect href="/" />;
  return (
    <Tabs screenOptions={tabBarOptions(colors.rose)}>
      <Tabs.Screen name="dashboard" options={{ title: 'الرئيسية', tabBarIcon: icon('grid', 'grid-outline') }} />
      <Tabs.Screen name="leads" options={{ title: 'الطلبات', tabBarIcon: icon('chatbubbles', 'chatbubbles-outline') }} />
      <Tabs.Screen name="storefront" options={{ title: 'صفحتي', tabBarIcon: icon('storefront', 'storefront-outline') }} />
      <Tabs.Screen name="vendor-reviews" options={{ title: 'التقييمات', tabBarIcon: icon('star', 'star-outline') }} />
      <Tabs.Screen name="vendor-account" options={{ title: 'حسابي', tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
