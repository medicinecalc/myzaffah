import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { t } from '../lib/i18n';
import { column, useWide } from '../lib/layout';
import { useStore } from '../state/AppStore';
import { colors } from '../theme';
import { LogoMark } from './Logo';
import { OtpLogin } from './OtpLogin';
import { backendEnabled, loadServerAdmins, serverIsAdmin, serverSignOut } from '../lib/auth';
import { Header, T } from './ui';

/**
 * Admin pages are for the people sam added as admins. They sign in with a one-time code like
 * everyone else; the code only works for a contact on the admin list.
 */
export function AdminGate({ children }: { children: ReactNode }) {
  const store = useStore();
  const wide = useWide();
  const [error, setError] = useState(false);
  if (store.session?.kind === 'admin') return <>{children}</>;
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top']}>
      <Header title={t('دخول المشرفين')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
      <ScrollView contentContainerStyle={{ padding: 24, gap: 18, maxWidth: 480, width: '100%', alignSelf: 'center' }}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <LogoMark size={56} />
          <T center color={colors.textMuted} style={{ lineHeight: 24 }}>
            {t('هذه الصفحة لمشرفي myzaffah فقط. أدخلوا الجوال أو البريد المسجّل في قائمة المشرفين.')}
          </T>
        </View>
        <OtpLogin
          cta={t('دخول')}
          onVerified={async (contact) => {
            if (backendEnabled) {
              // The server checks the verified email against the admin list.
              if (!(await serverIsAdmin())) {
                await serverSignOut();
                setError(true);
                return;
              }
              const list = (await loadServerAdmins()) ?? [];
              const me = list.find((a) => a.contact === contact.trim().toLowerCase());
              store.replaceAdmins(list);
              if (me) store.signInAdmin(me.id, me.contact);
              else setError(true);
              return;
            }
            const admin = store.admins.find((a) => a.contact.toLowerCase() === contact.trim().toLowerCase());
            if (!admin) {
              setError(true);
              return;
            }
            store.signInAdmin(admin.id, admin.contact);
          }}
        />
        {error ? (
          <T center color={colors.crimson}>
            {t('هذا الحساب ليس في قائمة المشرفين.')}
          </T>
        ) : null}
        {backendEnabled ? null : (
          <T variant="caption" center color={colors.textMuted}>
            {t('نسخة تجريبية: استخدموا owner@myzaffah.com')}
          </T>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
