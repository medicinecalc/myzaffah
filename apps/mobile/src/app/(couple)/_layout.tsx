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

export default function CoupleTabs() {
  const { session } = useStore();
  const wide = useWide();
  if (session?.kind !== 'couple') return <Redirect href="/" />;
  return (
    <Tabs tabBar={wide ? () => null : undefined} screenOptions={tabBarOptions(colors.primary)}>
      <Tabs.Screen name="home" options={{ title: t('الرئيسية'), tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="vendors" options={{ title: t('الخدمات'), tabBarIcon: icon('storefront', 'storefront-outline') }} />
      <Tabs.Screen name="planning" options={{ title: t('التخطيط'), tabBarIcon: icon('clipboard', 'clipboard-outline') }} />
      <Tabs.Screen name="guests" options={{ title: t('الضيوف'), tabBarIcon: icon('people', 'people-outline') }} />
      <Tabs.Screen name="account" options={{ title: t('حسابي'), tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
