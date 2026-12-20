import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { column, useWide } from '../lib/layout';
import { colors } from '../theme';
import { Header } from './ui';

/** Frame for a planning tool page: title bar with a back button, then a scrolling column. */
export function ToolPage({ title, subtitle, right, children }: { title: string; subtitle?: string; right?: ReactNode; children: ReactNode }) {
  const wide = useWide();
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top']}>
      <Header title={title} subtitle={subtitle} right={right} onBack={() => (router.canGoBack() ? router.back() : router.replace('/planning'))} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}
