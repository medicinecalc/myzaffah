import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/tabs';
import { tabBarOptions } from '../../components/TabBar';
import { useStore } from '../../state/AppStore';
import { colors } from '../../theme';
import { useWide } from '../../lib/layout';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (on: IconName, off: IconName) => ({ color, focused, size }: { color: unknown; focused: boolean; size: number }) => (
  <Ionicons name={focused ? on : off} color={color as string} size={size - 2} />
);

/** Vendor screens. Only reachable through the separate vendor login. */
export default function VendorTabs() {
  const { session } = useStore();
  const wide = useWide();
  if (session?.kind !== 'vendor') return <Redirect href="/" />;
  return (
    <Tabs tabBar={wide ? () => null : undefined} screenOptions={tabBarOptions(colors.rose)}>
      <Tabs.Screen name="dashboard" options={{ title: t('الرئيسية'), tabBarIcon: icon('grid', 'grid-outline') }} />
      <Tabs.Screen name="leads" options={{ title: t('الطلبات'), tabBarIcon: icon('chatbubbles', 'chatbubbles-outline') }} />
      <Tabs.Screen name="storefront" options={{ title: t('صفحتي'), tabBarIcon: icon('storefront', 'storefront-outline') }} />
      <Tabs.Screen name="vendor-reviews" options={{ title: t('التقييمات'), tabBarIcon: icon('star', 'star-outline') }} />
      <Tabs.Screen name="vendor-account" options={{ title: t('حسابي'), tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
