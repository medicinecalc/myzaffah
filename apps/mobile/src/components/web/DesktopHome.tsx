import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { CATEGORIES, categoryById } from '../../data/categories';
import { CHECKLIST_TEMPLATE } from '../../data/planning';
import { DISTANCE_OPTIONS, REGIONS, cityById, citiesIn, currencyOfCity, regionById } from '../../data/regions';
import { VENDORS } from '../../data/vendors';
import { ar, daysUntil, formatGregorian, formatHijri, formatPrice, formatRating } from '../../lib/format';
import { t } from '../../lib/i18n';
import { useStore } from '../../state/AppStore';
import { colors, fonts, shadow, tints } from '../../theme';
import { StarPattern } from '../Pattern';
import { VendorCard } from '../VendorCard';
import { Progress, T, type IconName } from '../ui';
import { Grid } from './Grid';
import { Select } from './Select';
import { SiteFooter, Wrap } from './Site';

const FEATURED = ['halls', 'photographers', 'florists', 'dresses', 'cakes', 'bands', 'transport', 'jewelers'];

/** The desktop website's home page, for visitors and signed-in couples. */
export function DesktopHome() {
  const { session, wedding, region, ratingFor, checklistDone, guests, bookingList, city: home } = useStore();
  const reg = regionById(region);
  const cities = citiesIn(region);
  const [catId, setCatId] = useState('halls');
  const [cityId, setCityId] = useState(home.id);
  const [km, setKm] = useState(25);
  // Follow the city picked at the top of the page.
  useEffect(() => setCityId(home.id), [home.id]);
  const [allCats, setAllCats] = useState(false);
  const isCouple = session?.kind === 'couple';

  const top = useMemo(
    () =>
      // The city's own vendors first, then the best of the rest of the country.
      VENDORS.filter((v) => cityById(v.cityId)!.region === home.region)
        .sort((a, b) => Number(b.cityId === home.id) - Number(a.cityId === home.id) || ratingFor(b.id).rating - ratingFor(a.id).rating)
        .slice(0, 4),
    [home.id, ratingFor],
  );
  const star = top[0];
  const cats = allCats ? CATEGORIES : FEATURED.map((id) => categoryById(id)!);

  const search = () => router.push(`/category/${catId}?city=${cityId}&km=${km}` as Href);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ flexGrow: 1 }}>
      {/* Hero */}
      <View style={{ backgroundColor: colors.primary, overflow: 'hidden' }}>
        <StarPattern id="hero" size={56} opacity={0.12} />
        <Wrap style={styles.hero}>
          <View style={{ flex: 1.4, minWidth: 480, gap: 16 }}>
            <T variant="calligraphy" color={colors.goldLight} style={{ fontSize: 30, lineHeight: 46 }}>
              {t('ليلة العمر تبدأ من هنا')}
            </T>
            <T style={{ fontFamily: fonts.display, fontSize: 50, lineHeight: 68 }} color="#FAF6EE">
              {isCouple ? t('أهلًا {0}، لنكمل تجهيز فرحكم', { 0: session.name }) : t('كل ما تحتاجونه لزفافكم، في مكان واحد')}
            </T>
            <T color="#D8E4DE" style={{ fontSize: 18, lineHeight: 34, maxWidth: 580 }}>
              {t('قاعات، مصورات، زفّات وزهور في الخليج والشام والعراق، مع قائمة مهام وضيوف وبطاقات دعوة تخطط بها العائلة معًا.')}
            </T>
            <View style={styles.searchBox}>
              <Select label={t('ماذا تبحثون عنه؟')} value={catId} onChange={setCatId} minWidth={180} options={CATEGORIES.map((c) => ({ value: c.id, label: t(c.name) }))} />
              <Select label={t('المدينة')} value={cityId} onChange={setCityId} options={cities.map((c) => ({ value: c.id, label: t(c.name) }))} />
              <Select label={t('المسافة')} value={km} onChange={setKm} minWidth={120} options={DISTANCE_OPTIONS.map((d) => ({ value: d, label: t('حتى {0} كم', { 0: ar(d) }) }))} />
              <Pressable onPress={search} style={styles.searchBtn} accessibilityRole="button">
                <Ionicons name="search" size={18} color="#fff" />
                <T variant="label" weight="bold" color="#fff" style={{ fontSize: 16 }}>
                  {t('بحث')}
                </T>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 28, marginTop: 6, flexWrap: 'wrap' }}>
              <Stat n={ar(CATEGORIES.length)} label={t('قسمًا للخدمات')} />
              <Stat n={ar(REGIONS.length)} label={t('دول')} />
              <T variant="label" color={colors.onPrimaryMuted} style={{ fontFamily: fonts.regular, alignSelf: 'center' }}>
                {t('أقسام رجال ونساء عند الطلب')}
              </T>
            </View>
          </View>
          <View style={{ flex: 1, minWidth: 380, alignItems: 'center', justifyContent: 'center', minHeight: 500 }}>
            <HeroArch />
            {star ? (
              <Pressable onPress={() => router.push(`/vendor/${star.id}`)} style={[styles.float, { bottom: 30, end: 0 }]} accessibilityRole="link">
                <T variant="label" weight="bold" style={{ fontSize: 15 }}>
                  {star.name}
                </T>
                <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
                  ★ {formatRating(ratingFor(star.id).rating)} · {t(home.name)}
                </T>
              </Pressable>
            ) : null}
            <View style={[styles.float, { top: 40, start: 0, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.bg }]}>
              <Ionicons name="shield-checkmark" size={16} color={colors.success} />
              <T variant="label" weight="semibold" color={colors.primary} style={{ fontSize: 13 }}>
                {t('مقدمو خدمات موثّقون')}
              </T>
            </View>
          </View>
        </Wrap>
      </View>

      {/* Your wedding at a glance */}
      {isCouple ? (
        <Wrap style={{ paddingTop: 40 }}>
          <View style={styles.glance}>
            <GlanceItem icon="calendar-outline" title={wedding?.date ? t('{0} يومًا', { 0: ar(daysUntil(new Date(wedding.date))) }) : t('حددوا التاريخ')} sub={wedding?.date ? `${formatGregorian(new Date(wedding.date))} · ${formatHijri(new Date(wedding.date))}` : t('من صفحة التخطيط')} href="/planning" />
            <GlanceItem icon="checkbox-outline" title={t('{0} من {1} مهمة', { 0: ar(checklistDone.length), 1: ar(CHECKLIST_TEMPLATE.length) })} sub={t('قائمة المهام')} href="/planning" progress={checklistDone.length / CHECKLIST_TEMPLATE.length} />
            <GlanceItem icon="calendar-number-outline" title={t('{0} حجوزات مؤكدة', { 0: ar(bookingList.filter((b) => b.status === 'confirmed').length) })} sub={t('حجوزاتي')} href="/bookings" />
            <GlanceItem icon="people-outline" title={t('{0} ضيفًا', { 0: ar(guests.reduce((s, g) => s + g.count, 0)) })} sub={t('{0} بيتًا أكدوا الحضور', { 0: ar(guests.filter((g) => g.rsvp === 'yes').length) })} href="/guests" />
          </View>
        </Wrap>
      ) : null}

      {/* Categories */}
      <Wrap style={{ paddingTop: 64 }}>
        <SectionTitle title={t('تصفحوا حسب الخدمة')} action={allCats ? t('أقل') : t('كل الأقسام الـ{0}', { 0: ar(CATEGORIES.length) })} onAction={() => setAllCats((x) => !x)} />
        <Grid cols={8} gap={18} min={110}>
          {cats.map((c, i) => {
            const [bg, fg] = tints[i % tints.length];
            return (
              <Pressable key={c.id} onPress={() => router.push(`/category/${c.id}`)} style={{ alignItems: 'center', gap: 10 }} accessibilityRole="link">
                {(state) => (
                  <>
                    <View style={[styles.catArch, { backgroundColor: bg }, (state as { hovered?: boolean }).hovered && { transform: [{ translateY: -3 }] }]}>
                      <Ionicons name={c.icon} size={34} color={fg} />
                    </View>
                    <T variant="label" center numberOfLines={2} style={{ fontSize: 14.5 }}>
                      {t(c.name)}
                    </T>
                  </>
                )}
              </Pressable>
            );
          })}
        </Grid>
      </Wrap>

      {/* Top rated */}
      <Wrap style={{ paddingTop: 72 }}>
        <SectionTitle title={t('مختارات في {0}', { 0: t(home.name) })} sub={t('الأعلى تقييمًا في مدينتكم')} />
        <Grid cols={4} gap={24} min={240}>
          {top.map((v) => (
            <VendorCard key={v.id} vendor={v} currency={currencyOfCity(v.cityId)} />
          ))}
        </Grid>
      </Wrap>

      {/* Planning tools */}
      {!isCouple ? (
        <Wrap style={{ paddingTop: 80 }}>
          <View style={styles.tools}>
            <View style={{ flex: 1, minWidth: 280, gap: 12, justifyContent: 'center' }}>
              <T variant="calligraphy" color={colors.goldText} style={{ fontSize: 24, lineHeight: 38 }}>
                {t('خططوا معًا')}
              </T>
              <T style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 46 }}>{t('أدوات تخطيط تجمع العائلة')}</T>
              <T color={colors.body} style={{ fontSize: 16, lineHeight: 30 }}>
                {t('قائمة مهام بالتواريخ الهجرية والميلادية، وجدول يوم الفرح، وتوزيع الطاولات، وبطاقة دعوة برابط للرد، يشارككم فيها الأهل.')}
              </T>
              <Pressable onPress={() => router.push('/auth/couple-login')} style={[styles.pillBtn, { alignSelf: 'flex-start', marginTop: 6 }]} accessibilityRole="link">
                <T variant="label" weight="semibold" color="#FAF6EE" style={{ fontSize: 15 }}>
                  {t('ابدأوا التخطيط مجانًا')}
                </T>
              </Pressable>
            </View>
            <View style={{ flex: 2, minWidth: 520, flexDirection: 'row', gap: 16 }}>
              <ToolCard icon="checkbox-outline" title={t('قائمة المهام')} body={t('خطوات مرتبة حسب الأشهر المتبقية، للخطبة والملكة والحناء والزفة.')} />
              <ToolCard icon="grid-outline" title={t('توزيع الطاولات')} body={t('وزعوا البيوت على الطاولات، مع أقسام الرجال والنساء إن اخترتموها.')} />
              <ToolCard icon="mail-open-outline" title={t('الضيوف والدعوات')} body={t('بطاقة بتصميمكم وصورتكم إن أحببتم، ترسل عبر واتساب مع رابط يرد منه الضيوف.')} />
            </View>
          </View>
        </Wrap>
      ) : null}

      {/* Trust */}
      <Wrap style={{ paddingTop: 80, flexDirection: 'row', gap: 28, flexWrap: 'wrap' }}>
        <Trust icon="shield-checkmark-outline" title={t('مقدمو خدمات مرخّصون')} body={t('لا تُنشر صفحة إلا بعد أن يراجع فريقنا الرخصة التجارية وصور النشاط.')} />
        <Trust icon="star-outline" title={t('تقييمات من حجوزات حقيقية')} body={t('لا يقيّم إلا من أكّد حجزه عبر التطبيق، ويحق لمقدم الخدمة الرد والاعتراض.')} />
        <Trust icon="chatbubbles-outline" title={t('تواصل وحجز داخل المنصة')} body={t('اطلبوا العروض وأرسلوا الصور في المحادثة، وأكدوا الحجز بسياسة إلغاء واضحة.')} />
      </Wrap>

      {/* Vendors */}
      {!session ? (
        <Wrap style={{ paddingTop: 80 }}>
          <View style={styles.vendorCta}>
            <View style={{ flex: 1, minWidth: 320, gap: 6 }}>
              <T style={{ fontFamily: fonts.display, fontSize: 30, lineHeight: 42 }}>{t('هل أنت مقدم خدمة أفراح؟')}</T>
              <T color={colors.body} style={{ fontSize: 16, lineHeight: 30 }}>
                {t('قدّم طلبك مع رخصتك وصور نشاطك. أول ١٨٠ يومًا من قبول طلبك مجانًا، ثم رسم شهري رمزي حتى نهاية السنة الأولى، ثم السعر الكامل. بلا عمولة على الحجوزات.')}
              </T>
            </View>
            <Pressable onPress={() => router.push('/auth/vendor-apply')} style={[styles.pillBtn, { backgroundColor: colors.gold }]} accessibilityRole="link">
              <T variant="label" weight="bold" color="#fff" style={{ fontSize: 15.5 }}>
                {t('سجّل نشاطك التجاري')}
              </T>
            </Pressable>
          </View>
        </Wrap>
      ) : null}

      <View style={{ flex: 1 }} />
      <SiteFooter />
    </ScrollView>
  );
}

/** The hero's signature arch: nested gold arches over the star pattern, like a doorway. */
function HeroArch() {
  const arch = (w: number, h: number, extra?: object) => ({
    width: w,
    height: h,
    borderTopLeftRadius: w / 2,
    borderTopRightRadius: w / 2,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    ...extra,
  });
  return (
    <View style={[arch(360, 480), { borderWidth: 1.5, borderColor: colors.gold, padding: 10 }]}>
      <View style={[arch(337, 457), { backgroundColor: colors.primaryMid, overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-end' }]}>
        <StarPattern id="hero-arch" size={40} opacity={0.22} />
        <View style={[arch(260, 380), { borderWidth: 1, borderColor: 'rgba(231,201,138,0.55)', borderBottomWidth: 0, alignItems: 'center', justifyContent: 'flex-end' }]}>
          <View style={[arch(180, 290), { borderWidth: 1, borderColor: 'rgba(231,201,138,0.4)', borderBottomWidth: 0, alignItems: 'center', justifyContent: 'center' }]}>
            <Ionicons name="sparkles" size={34} color={colors.goldLight} />
          </View>
        </View>
      </View>
    </View>
  );
}

function Stat({ n, label }: { n: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
      <T style={{ fontFamily: fonts.display, fontSize: 24, lineHeight: 34 }} color={colors.goldLight}>
        {n}
      </T>
      <T variant="label" color={colors.onPrimaryMuted} style={{ fontFamily: fonts.regular }}>
        {label}
      </T>
    </View>
  );
}

export function SectionTitle({ title, sub, action, onAction }: { title: string; sub?: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 26, gap: 12 }}>
      <View style={{ gap: 4 }}>
        <T style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 46 }}>{title}</T>
        {sub ? (
          <T color={colors.textMuted} style={{ fontSize: 15 }}>
            {sub}
          </T>
        ) : null}
      </View>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" style={{ paddingVertical: 10 }}>
          <T variant="label" weight="semibold" color={colors.goldText} style={{ fontSize: 15 }}>
            {action}
          </T>
        </Pressable>
      ) : null}
    </View>
  );
}

function GlanceItem({ icon, title, sub, href, progress }: { icon: IconName; title: string; sub: string; href: Href; progress?: number }) {
  return (
    <Pressable onPress={() => router.push(href)} style={styles.glanceItem} accessibilityRole="link">
      <View style={styles.glanceIcon}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <T variant="heading" numberOfLines={1}>
          {title}
        </T>
        <T variant="caption" color={colors.textMuted} numberOfLines={1} style={{ fontSize: 13 }}>
          {sub}
        </T>
        {progress !== undefined ? <Progress value={progress} /> : null}
      </View>
    </Pressable>
  );
}

function ToolCard({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.surfaceAlt, borderRadius: 20, padding: 22, gap: 12 }}>
      <View style={styles.glanceIcon}>
        <Ionicons name={icon} size={22} color={colors.primary} />
      </View>
      <T variant="heading">{title}</T>
      <T color={colors.body} style={{ fontSize: 14, lineHeight: 25 }}>
        {body}
      </T>
    </View>
  );
}

function Trust({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <View style={{ flex: 1, minWidth: 300, flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
      <View style={[styles.glanceIcon, { width: 52, height: 52, borderRadius: 26 }]}>
        <Ionicons name={icon} size={24} color={colors.primary} />
      </View>
      <View style={{ flex: 1, gap: 4 }}>
        <T variant="heading">{title}</T>
        <T color={colors.body} style={{ fontSize: 14.5, lineHeight: 26 }}>
          {body}
        </T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', flexWrap: 'wrap', gap: 56, alignItems: 'center', paddingTop: 64, paddingBottom: 76 },
  searchBox: { marginTop: 10, backgroundColor: colors.surface, borderRadius: 20, padding: 10, flexDirection: 'row', alignItems: 'stretch', gap: 8, maxWidth: 700, ...shadow, shadowOpacity: 0.25, shadowRadius: 30 },
  searchBtn: { minHeight: 56, paddingHorizontal: 30, borderRadius: 14, backgroundColor: colors.gold, flexDirection: 'row', alignItems: 'center', gap: 8 },
  float: { position: 'absolute', backgroundColor: colors.surface, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, minWidth: 190, ...shadow, shadowOpacity: 0.25, shadowRadius: 20 },
  glance: { flexDirection: 'row', flexWrap: 'wrap', gap: 16, backgroundColor: colors.surface, borderRadius: 24, borderWidth: 1, borderColor: colors.border, padding: 18, ...shadow },
  glanceItem: { flex: 1, minWidth: 220, flexDirection: 'row', gap: 12, alignItems: 'center', padding: 10, borderRadius: 16 },
  glanceIcon: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  catArch: { width: '100%', maxWidth: 120, aspectRatio: 1, borderTopLeftRadius: 60, borderTopRightRadius: 60, borderBottomLeftRadius: 16, borderBottomRightRadius: 16, alignItems: 'center', justifyContent: 'center' },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 40, backgroundColor: colors.surface, borderRadius: 28, borderWidth: 1, borderColor: colors.border, padding: 44 },
  pillBtn: { minHeight: 48, paddingHorizontal: 24, borderRadius: 24, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  vendorCta: { flexDirection: 'row', flexWrap: 'wrap', gap: 24, alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: colors.goldLight, borderRadius: 28, paddingVertical: 40, paddingHorizontal: 48 },
});
