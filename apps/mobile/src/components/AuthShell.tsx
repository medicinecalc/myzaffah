import { backIcon, t } from '../lib/i18n';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { useWide } from '../lib/layout';
import { StarPattern } from './Pattern';
import { RoundButton, Screen, T } from './ui';

/** Shared look for the sign-in screens: a green patterned band with the title, then the form. */
export function AuthShell({ eyebrow, title, body, children }: { eyebrow: string; title: string; body: string; children: ReactNode }) {
  const wide = useWide();
  return (
    <Screen padded={false} style={wide ? { paddingTop: 40, maxWidth: 620 } : undefined}>
      <View style={{ backgroundColor: colors.primary, paddingHorizontal: wide ? 32 : 20, paddingTop: wide ? 24 : 12, paddingBottom: 40, overflow: 'hidden', gap: 18, borderTopLeftRadius: wide ? 28 : 0, borderTopRightRadius: wide ? 28 : 0 }}>
        <StarPattern id="auth" />
        <View style={{ alignSelf: 'flex-start' }}>
          <RoundButton icon={backIcon()} label={t('رجوع')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} translucent />
        </View>
        <View style={{ gap: 4 }}>
          <T variant="caption" color={colors.goldLight} style={{ fontSize: 13 }}>
            {eyebrow}
          </T>
          <T variant="display" color="#FAF6EE">
            {title}
          </T>
          <T color={colors.onPrimaryMuted}>{body}</T>
        </View>
      </View>
      <View style={[{ marginTop: -22, backgroundColor: colors.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingTop: 26, gap: 20 }, wide && { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 26, borderBottomRightRadius: 26, padding: 32 }]}>
        {children}
      </View>
    </Screen>
  );
}
