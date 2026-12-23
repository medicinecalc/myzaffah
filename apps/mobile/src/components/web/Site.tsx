import { Ionicons } from '@expo/vector-icons';
import { router, usePathname, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { categoryById } from '../../data/categories';
import { t } from '../../lib/i18n';
import { SITE_MAX } from '../../lib/layout';
import { useStore } from '../../state/AppStore';
import { colors, fonts } from '../../theme';
import { PrefsBar } from '../PrefsBar';
import { Logo } from '../Logo';
import { ZelligeBand } from '../Pattern';
import { T } from '../ui';

/** Centres desktop content at the site's maximum width. */
export function Wrap({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ width: '100%', maxWidth: SITE_MAX, alignSelf: 'center', paddingHorizontal: 32 }, style]}>{children}</View>;
}

/** The vendor categories grouped for the desktop menu. */
export const MENU_GROUPS: { title: string; ids: string[] }[] = [
  { title: 'الحفل والمكان', ids: ['halls', 'planners', 'catering', 'cakes', 'parties', 'rentals'] },
  { title: 'التصوير والترفيه', ids: ['photographers', 'video', 'photobooth', 'dj', 'bands', 'singers', 'dance'] },
  { title: 'العروس والعريس', ids: ['dresses', 'beauty', 'jewelers', 'officiants'] },
  { title: 'التفاصيل', ids: ['florists', 'decor', 'invitations', 'favors', 'transport', 'travel', 'insurance'] },
];

type NavItem = { label: string; href: Href; match: string };

/** Hover-aware link: plain text that turns gold on hover and when active. */
function NavLink({ label, onPress, active }: { label: string; onPress: () => void; active?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={{ paddingVertical: 10 }}>
      {(state) => {
        const hovered = (state as { hovered?: boolean }).hovered;
        return (
          <T variant="label" style={{ fontSize: 15, fontFamily: active ? fonts.bold : fonts.medium }} color={active || hovered ? colors.goldText : colors.text}>
            {label}
          </T>
        );
      }}
    </Pressable>
  );
}

function MenuLink({ label, onPress, strong }: { label: string; onPress: () => void; strong?: boolean }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="link" style={{ paddingVertical: 6 }}>
      {(state) => (
        <T
          style={{ fontSize: 14.5, lineHeight: 22, fontFamily: strong ? fonts.semibold : fonts.regular }}
          color={(state as { hovered?: boolean }).hovered ? colors.goldText : strong ? colors.primary : colors.body}
        >
          {label}
        </T>
      )}
    </Pressable>
  );
}

/**
 * The desktop website's header: a thin green bar with language, currency and vendor links,
 * then the main menu. "الخدمات" opens a menu of all vendor categories.
 */
export function SiteHeader() {
  const { session } = useStore();
  const pathname = usePathname();
  const { height } = useWindowDimensions();
  const [menu, setMenu] = useState(false);
  const isCouple = session?.kind === 'couple';
  const isVendor = session?.kind === 'vendor';
  const isAdmin = session?.kind === 'admin';

  const go = (href: Href) => {
    setMenu(false);
    router.push(href);
  };
  const needLogin = (href: Href): Href => (isCouple ? href : '/auth/couple-login');

  const coupleNav: NavItem[] = [
    { label: t('القاعات'), href: '/category/halls', match: '/category/halls' },
    { label: t('التخطيط'), href: needLogin('/planning'), match: '/planning' },
    { label: t('الضيوف'), href: needLogin('/guests'), match: '/guests' },
    { label: t('الرسائل'), href: needLogin('/inbox'), match: '/inbox' },
    { label: t('المقالات'), href: '/articles', match: '/articles' },
  ];
  const vendorNav: NavItem[] = [
    { label: t('لوحة التحكم'), href: '/dashboard', match: '/dashboard' },
    { label: t('الطلبات'), href: '/leads', match: '/leads' },
    { label: t('الحجوزات'), href: '/bookings', match: '/bookings' },
    { label: t('صفحتي'), href: '/storefront', match: '/storefront' },
    { label: t('التقييمات'), href: '/vendor-reviews', match: '/vendor-reviews' },
  ];
  const adminNav: NavItem[] = [
    { label: t('لوحة الإدارة'), href: '/admin', match: '/admin' },
    { label: t('المقالات'), href: '/articles', match: '/articles' },
  ];
  const nav = isAdmin ? adminNav : isVendor ? vendorNav : coupleNav;
  const initial = session?.kind === 'couple' ? session.name.trim().charAt(0) : t('م');

  return (
    <View style={styles.root}>
      {/* Top bar */}
      <View style={{ backgroundColor: colors.primary }}>
        <Wrap style={styles.topBar}>
          <T variant="caption" color="#E6EEEA" style={{ fontSize: 13 }}>
            {isVendor ? t('١٨٠ يومًا مجانًا، ثم رسم رمزي حتى نهاية السنة الأولى، بلا عمولة') : t('تصفح مقدمي الخدمات مجاني دائمًا')}
          </T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
            <PrefsBar dark />
            {!session ? (
              <>
                <Pressable onPress={() => go('/auth/vendor-login')} accessibilityRole="link">
                  <T variant="label" color="#E6EEEA" style={{ fontSize: 13 }}>
                    {t('دخول مقدمي الخدمات')}
                  </T>
                </Pressable>
                <Pressable onPress={() => go('/auth/vendor-apply')} accessibilityRole="link">
                  <T variant="label" weight="semibold" color={colors.goldLight} style={{ fontSize: 13 }}>
                    {t('هل أنت مقدم خدمة؟ انضم إلينا')}
                  </T>
                </Pressable>
              </>
            ) : null}
          </View>
        </Wrap>
      </View>

      {/* Main menu */}
      <View style={styles.header}>
        <Wrap style={styles.headerRow}>
          <Pressable onPress={() => go(isAdmin ? '/admin' : isVendor ? '/dashboard' : isCouple ? '/home' : '/')} accessibilityRole="link" accessibilityLabel="myzaffah">
            <Logo size={28} />
          </Pressable>

          <View style={styles.nav}>
            {!isVendor && !isAdmin ? (
              <Pressable onPress={() => setMenu((m) => !m)} accessibilityRole="button" accessibilityState={{ expanded: menu }} style={styles.menuBtn}>
                <T variant="label" weight="semibold" style={{ fontSize: 15 }} color={menu || pathname.startsWith('/category') || pathname === '/vendors' ? colors.goldText : colors.text}>
                  {t('الخدمات')}
                </T>
                <Ionicons name={menu ? 'chevron-up' : 'chevron-down'} size={14} color={colors.text} />
              </Pressable>
            ) : null}
            {nav.map((n) => (
              <NavLink key={n.match} label={n.label} active={pathname === n.match} onPress={() => go(n.href)} />
            ))}
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {session ? (
              <Pressable
                onPress={() => go(isAdmin ? '/admin' : isVendor ? '/vendor-account' : '/account')}
                style={[styles.avatar, isVendor && { backgroundColor: colors.rose }]}
                accessibilityRole="link"
                accessibilityLabel={t('حسابي')}
              >
                <T style={{ fontFamily: fonts.display, fontSize: 18, lineHeight: 26 }} color="#FAF6EE">
                  {initial}
                </T>
              </Pressable>
            ) : (
              <>
                <Pressable onPress={() => go('/auth/couple-login')} style={styles.ghostBtn} accessibilityRole="link">
                  <T variant="label" weight="semibold" color={colors.primary}>
                    {t('تسجيل الدخول')}
                  </T>
                </Pressable>
                <Pressable onPress={() => go('/auth/couple-login')} style={styles.primaryBtn} accessibilityRole="link">
                  <T variant="label" weight="semibold" color="#FAF6EE" style={{ fontSize: 14.5 }}>
                    {t('ابدأوا التخطيط مجانًا')}
                  </T>
                </Pressable>
              </>
            )}
          </View>
        </Wrap>
      </View>

      <ZelligeBand id="site-zellige" height={10} />

      {/* Full vendor menu */}
      {menu ? (
        <View style={[styles.menuLayer, { height }]}>
          <View style={styles.menuPanel}>
            <Wrap style={{ flexDirection: 'row', gap: 28, paddingTop: 28, paddingBottom: 32 }}>
              <View style={styles.menuYours}>
                <T variant="caption" weight="bold" color={colors.goldText} style={{ marginBottom: 6 }}>
                  {t('خدماتكم')}
                </T>
                <MenuLink label={t('مدير الخدمات')} onPress={() => go(needLogin('/manager'))} />
                <MenuLink label={t('الرسائل')} onPress={() => go(needLogin('/inbox'))} />
                <MenuLink label={t('تقييماتي')} onPress={() => go(needLogin('/my-reviews'))} />
                <View style={{ height: 1, backgroundColor: colors.borderStrong, marginVertical: 10 }} />
                <MenuLink label={t('كل الأقسام')} strong onPress={() => go(isCouple ? '/vendors' : '/browse')} />
              </View>
              {MENU_GROUPS.map((g) => (
                <View key={g.title} style={{ flex: 1 }}>
                  <T variant="caption" weight="bold" color={colors.goldText} style={{ marginBottom: 6 }}>
                    {t(g.title)}
                  </T>
                  {g.ids.map((id) => (
                    <MenuLink key={id} label={t(categoryById(id)!.name)} onPress={() => go(`/category/${id}`)} />
                  ))}
                </View>
              ))}
            </Wrap>
          </View>
          <Pressable style={{ flex: 1 }} onPress={() => setMenu(false)} accessibilityLabel={t('إغلاق القائمة')} />
        </View>
      ) : null}
    </View>
  );
}

/** The desktop website's footer. */
export function SiteFooter() {
  const { session } = useStore();
  const couple = session?.kind === 'couple';
  const col = (title: string, links: [string, Href][]) => (
    <View style={{ flex: 1, minWidth: 140, gap: 2 }}>
      <T variant="label" weight="bold" color={colors.goldLight} style={{ marginBottom: 8 }}>
        {title}
      </T>
      {links.map(([label, href]) => (
        <Pressable key={label} onPress={() => router.push(href)} accessibilityRole="link" style={{ paddingVertical: 5 }}>
          <T variant="label" color={colors.onPrimaryMuted} style={{ fontFamily: fonts.regular }}>
            {label}
          </T>
        </Pressable>
      ))}
    </View>
  );
  return (
    <View style={{ backgroundColor: colors.primary, marginTop: 88 }}>
      <ZelligeBand id="footer-zellige" height={12} />
      <Wrap style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 48, paddingTop: 56, paddingBottom: 40 }}>
        <View style={{ flex: 2, minWidth: 260, gap: 10 }}>
          <View style={{ alignSelf: 'flex-start' }}>
            <Logo size={28} dark />
          </View>
          <T color={colors.onPrimaryMuted} style={{ maxWidth: 340, fontSize: 14.5, lineHeight: 27 }}>
            {t('منصة عربية لتخطيط الأفراح في الخليج والشام والعراق.')}
          </T>
        </View>
        {col(t('للعرسان'), [
          [t('الخدمات'), couple ? '/vendors' : '/browse'],
          [t('التخطيط'), couple ? '/planning' : '/auth/couple-login'],
          [t('الضيوف'), couple ? '/guests' : '/auth/couple-login'],
        ])}
        {col(t('لمقدمي الخدمات'), [
          [t('انضم إلينا'), '/auth/vendor-apply'],
          [t('دخول مقدمي الخدمات'), '/auth/vendor-login'],
          [t('اتفاقية مقدمي الخدمات'), '/legal/vendor-agreement'],
        ])}
        {col(t('myzaffah'), [
          [t('المقالات'), '/articles'],
          [t('شروط الاستخدام'), '/legal/terms'],
          [t('سياسة الخصوصية'), '/legal/privacy'],
          [t('دخول المشرفين'), '/admin'],
        ])}
      </Wrap>
      <Wrap>
        <View style={{ borderTopWidth: 1, borderTopColor: colors.primaryMid, paddingTop: 18, paddingBottom: 22 }}>
          <T variant="caption" color={colors.onPrimaryMuted} style={{ fontSize: 13 }}>
            {t('© ٢٠٢٦ myzaffah. مقدم الخدمة مسؤول عن موافقة من يظهر في الصور التي ينشرها.')}
          </T>
        </View>
      </Wrap>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { zIndex: 20, position: 'relative' },
  topBar: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingVertical: 4 },
  header: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  headerRow: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 32 },
  nav: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 26, flexWrap: 'wrap' },
  menuBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10 },
  cityPill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 16, borderRadius: 21, borderWidth: 1, borderColor: colors.borderStrong, backgroundColor: colors.surface },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  ghostBtn: { height: 44, paddingHorizontal: 16, justifyContent: 'center' },
  primaryBtn: { height: 44, paddingHorizontal: 22, borderRadius: 22, backgroundColor: colors.primary, justifyContent: 'center' },
  menuLayer: { position: 'absolute', top: '100%', start: 0, end: 0, backgroundColor: 'rgba(15,20,18,0.25)' },
  menuPanel: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.borderStrong },
  menuYours: { width: 200, backgroundColor: colors.surfaceAlt, borderRadius: 16, padding: 18 },
});
