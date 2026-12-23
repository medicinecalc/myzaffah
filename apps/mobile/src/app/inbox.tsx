import { column, useWide } from '../lib/layout';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Empty, Header, Photo, T } from '../components/ui';
import { categoryById } from '../data/categories';
import { t } from '../lib/i18n';
import { useStore } from '../state/AppStore';
import { colors, radius } from '../theme';

/** Vendor inbox: every chat with a vendor, newest first. */
export default function Inbox() {
  const wide = useWide();
  const { myChats, getVendor } = useStore();
  const threads = Object.entries(myChats)
    .map(([id, msgs]) => ({ v: getVendor(id), last: msgs[msgs.length - 1] }))
    .filter((x) => x.v && x.last)
    .sort((a, b) => b.last.at.localeCompare(a.last.at));

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top']}>
      <Header title={t('صندوق الرسائل')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/vendors'))} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 10 }}>
        {threads.length === 0 ? <Empty icon="chatbubbles-outline" title={t('لا توجد محادثات بعد')} body={t('اطلبوا عرض سعر من صفحة أي مقدم خدمة لبدء محادثة.')} /> : null}
        {threads.map(({ v, last }) => (
          <Pressable
            key={v!.id}
            onPress={() => router.push(`/chat/${v!.id}`)}
            style={{ flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: 14 }}
            accessibilityRole="button"
          >
            <Photo seed={v!.media[0]?.seed} icon={categoryById(v!.categoryId)?.icon} rounded={24} style={{ width: 48, height: 48 }} />
            <View style={{ flex: 1 }}>
              <T variant="label" weight="semibold" style={{ fontSize: 15 }}>
                {v!.name}
              </T>
              <T variant="caption" color={colors.textMuted} numberOfLines={1}>
                {last.from === 'couple' ? `${t('أنتم:')} ` : ''}
                {last.text}
              </T>
            </View>
            <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.primary} />
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
