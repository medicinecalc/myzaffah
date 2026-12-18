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

export default function CoupleTabs() {
  const { session } = useStore();
  if (session?.kind !== 'couple') return <Redirect href="/" />;
  return (
    <Tabs screenOptions={tabBarOptions(colors.primary)}>
      <Tabs.Screen name="home" options={{ title: 'الرئيسية', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="favorites" options={{ title: 'المفضلة', tabBarIcon: icon('heart', 'heart-outline') }} />
      <Tabs.Screen name="planning" options={{ title: 'التخطيط', tabBarIcon: icon('clipboard', 'clipboard-outline') }} />
      <Tabs.Screen name="guests" options={{ title: 'الضيوف', tabBarIcon: icon('people', 'people-outline') }} />
      <Tabs.Screen name="account" options={{ title: 'حسابي', tabBarIcon: icon('person', 'person-outline') }} />
    </Tabs>
  );
}
