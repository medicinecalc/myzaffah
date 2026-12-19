import { column, useWide } from '../../lib/layout';
import { backIcon, isRTL, t, writingDirection } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Empty, Photo, RoundButton, Row, T } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { ar } from '../../lib/format';
import { useStore, type ChatMessage } from '../../state/AppStore';
import { colors, fonts, radius } from '../../theme';

function time(iso: string) {
  const d = new Date(iso);
  return ar(`${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`);
}

/**
 * In-app chat between a couple and a vendor. All contact stays here:
 * phone numbers, emails and social handles are masked before a booking,
 * as the vendor agreement requires.
 */
export default function Chat() {
  const wide = useWide();
  const { vendorId } = useLocalSearchParams<{ vendorId: string }>();
  const store = useStore();
  const vendor = store.getVendor(vendorId);
  const me: ChatMessage['from'] = store.session?.kind === 'vendor' ? 'vendor' : 'couple';
  const [text, setText] = useState('');
  const [warning, setWarning] = useState(false);
  const list = useRef<FlatList<ChatMessage>>(null);

  if (!vendor) return <Empty icon="alert-circle" title={t('المحادثة غير موجودة')} />;
  const cat = categoryById(vendor.categoryId);
  const messages = store.chats[vendor.id] ?? [];
  const title = me === 'couple' ? vendor.name : t('العرسان: سارة وفهد');

  const send = () => {
    if (!text.trim()) return;
    const { flagged } = store.sendMessage(vendor.id, me, text);
    setWarning(flagged);
    setText('');
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
  };

  const attach = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (!res.canceled && res.assets[0]) store.sendMessage(vendor.id, me, t('📷 صورة إلهام'));
  };

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top', 'bottom']}>
      <Row gap={12} style={styles.header}>
        <RoundButton icon={backIcon()} label={t('رجوع')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} />
        <Photo seed={vendor.media[0]?.seed} icon={cat?.icon} rounded={20} style={{ width: 40, height: 40 }} />
        <View style={{ flex: 1 }}>
          <T variant="heading" numberOfLines={1}>
            {title}
          </T>
          <Row gap={5}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.success }} />
            <T variant="caption" color={colors.textMuted}>
              {t('يرد عادة خلال ساعتين')}
            </T>
          </Row>
        </View>
      </Row>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={list}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={
            <View style={styles.notice}>
              <Ionicons name="shield-checkmark-outline" size={18} color={colors.goldText} />
              <T variant="caption" color={colors.body} style={{ flex: 1, fontSize: 12.5 }}>
                {t('المحادثة داخل التطبيق تحمي حقكم. لا تُشارك أرقام الهاتف أو الحسابات قبل الحجز، وتُخفى تلقائيًا.')}
              </T>
            </View>
          }
          renderItem={({ item }) => {
            const mine = item.from === me;
            return (
              <View style={[styles.bubble, mine ? styles.mine : styles.theirs, { alignSelf: mine === isRTL() ? 'flex-start' : 'flex-end' }]}>
                <T color={mine ? '#FAF6EE' : colors.text} style={{ fontSize: 14.5, lineHeight: 24 }}>
                  {item.text}
                </T>
                <Row gap={4} style={{ alignSelf: 'flex-end' }}>
                  {item.flagged ? <Ionicons name="eye-off-outline" size={11} color={mine ? colors.goldLight : colors.rose} /> : null}
                  <T variant="caption" color={mine ? colors.onPrimaryMuted : colors.textMuted} style={{ fontSize: 11 }}>
                    {time(item.at)}
                  </T>
                </Row>
              </View>
            );
          }}
        />

        {warning ? (
          <View style={styles.warning}>
            <Ionicons name="alert-circle" size={18} color={colors.rose} />
            <T variant="caption" color={colors.roseText} style={{ flex: 1, fontSize: 12.5 }}>
              {t('أخفينا معلومات تواصل من رسالتكم. التواصل خارج التطبيق قبل الحجز مخالف لاتفاقية مقدمي الخدمات.')}
            </T>
          </View>
        ) : null}

        <Row gap={10} style={styles.composer}>
          <Pressable onPress={attach} style={styles.iconBtn} accessibilityLabel={t('إرفاق صورة إلهام')}>
            <Ionicons name="image-outline" size={21} color={colors.primary} />
          </Pressable>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={t('اكتبوا رسالتكم…')}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { writingDirection: writingDirection() }]}
            onSubmitEditing={send}
            returnKeyType="send"
          />
          <Pressable onPress={send} style={[styles.iconBtn, styles.send]} accessibilityLabel={t('إرسال')}>
            <Ionicons name="send" size={18} color="#fff" style={isRTL() ? { transform: [{ scaleX: -1 }] } : undefined} />
          </Pressable>
        </Row>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.borderStrong, backgroundColor: colors.surface },
  notice: { flexDirection: 'row', gap: 8, backgroundColor: colors.goldSoft, borderRadius: 14, padding: 12, marginBottom: 6, alignItems: 'flex-start' },
  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 9, borderRadius: 18, gap: 2 },
  mine: { alignSelf: 'flex-start', backgroundColor: colors.primary, borderBottomStartRadius: 6 },
  theirs: { alignSelf: 'flex-end', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderBottomEndRadius: 6 },
  warning: { flexDirection: 'row', gap: 8, backgroundColor: colors.roseSoft, marginHorizontal: 16, marginBottom: 8, padding: 10, borderRadius: 12 },
  composer: { paddingHorizontal: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.borderStrong, backgroundColor: colors.surface },
  iconBtn: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primarySoft },
  send: { backgroundColor: colors.primary },
  input: {
    flex: 1,
    minWidth: 0,
    width: '100%',
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    paddingHorizontal: 16,
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
});
