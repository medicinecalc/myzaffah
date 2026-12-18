import { backIcon, t } from '../lib/i18n';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { colors } from '../theme';
import { StarPattern } from './Pattern';
import { RoundButton, Screen, T } from './ui';

/** Shared look for the sign-in screens: a green patterned band with the title, then the form. */
export function AuthShell({ eyebrow, title, body, children }: { eyebrow: string; title: string; body: string; children: ReactNode }) {
  return (
    <Screen padded={false}>
      <View style={{ backgroundColor: colors.primary, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40, overflow: 'hidden', gap: 18 }}>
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
      <View style={{ marginTop: -22, backgroundColor: colors.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingTop: 26, gap: 20 }}>
        {children}
      </View>
    </Screen>
  );
}
