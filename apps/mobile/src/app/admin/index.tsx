import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AdminGate } from '../../components/AdminGate';
import { bookingDate } from '../../components/BookingCard';
import { Pearl } from '../../components/Pearl';
import { Button, Card, Chip, Field, Row, Stars, T, Tag, type IconName } from '../../components/ui';
import { LICENCE_KINDS, type VendorApplication } from '../../data/admin';
import { PROBLEM_REASONS } from '../../data/bookings';
import { categoryById } from '../../data/categories';
import { REGIONS, citiesIn, cityById, currencyOfCity, type RegionId } from '../../data/regions';
import { ar, formatPrice } from '../../lib/format';
import { honorYear } from '../../lib/honors';
import { addServerAdmin, backendEnabled, loadServerAdmins } from '../../lib/auth';
import { getLang, t } from '../../lib/i18n';
import { useWide } from '../../lib/layout';
import { useStore } from '../../state/AppStore';
import { colors, fonts, radius } from '../../theme';

type Section = 'apps' | 'photos' | 'disputes' | 'reviews' | 'dana' | 'founding' | 'articles' | 'admins';

const FOUNDING_MAX = 20;

/** The admin area: everything an admin approves or decides by hand. */
export default function AdminPage() {
  return (
    <AdminGate>
      <Admin />
    </AdminGate>
  );
}

function Admin() {
  const store = useStore();
  const wide = useWide();
  const [sec, setSec] = useState<Section>('apps');
  const sess = store.session;
  const me = sess?.kind === 'admin' ? store.admins.find((a) => a.id === sess.adminId) : undefined;

  const pendingApps = store.applications.filter((a) => a.status === 'pending').length;
  const disputes = store.bookingList.filter((b) => b.problem?.status === 'with_admin').length + store.reviews.filter((r) => r.dispute === 'under_review').length;
  const imports = store.importedReviews.filter((r) => r.status === 'pending').length;
  const photos =
    Object.values(store.vendorEdits).reduce((n, e) => n + (e.uploads ?? []).filter((u) => u.status === 'pending').length, 0) +
    store.couplePhotos.filter((p) => p.status === 'pending').length;

  const NAV: { id: Section; label: string; icon: IconName; count?: number }[] = [
    { id: 'apps', label: 'طلبات الانضمام', icon: 'document-text-outline', count: pendingApps },
    { id: 'photos', label: 'الصور', icon: 'images-outline', count: photos },
    { id: 'disputes', label: 'البلاغات والنزاعات', icon: 'alert-circle-outline', count: disputes },
    { id: 'reviews', label: 'التقييمات المستوردة', icon: 'chatbox-ellipses-outline', count: imports },
    { id: 'dana', label: 'الدانة', icon: 'sparkles-outline' },
    { id: 'founding', label: 'المؤسسون', icon: 'ribbon-outline' },
    { id: 'articles', label: 'المقالات', icon: 'newspaper-outline' },
    { id: 'admins', label: 'المشرفون', icon: 'people-outline' },
  ];

  const nav = (
    <View style={wide ? styles.side : undefined}>
      <ScrollView horizontal={!wide} showsHorizontalScrollIndicator={false} contentContainerStyle={wide ? { gap: 4 } : { gap: 8, paddingHorizontal: 20 }}>
        {NAV.map((n) => {
          const on = sec === n.id;
          return (
            <Pressable key={n.id} onPress={() => setSec(n.id)} style={[wide ? styles.navItem : styles.navChip, on && (wide ? styles.navOn : styles.navChipOn)]} accessibilityRole="tab" accessibilityState={{ selected: on }}>
              <Ionicons name={n.icon} size={18} color={on ? (wide ? colors.royal : '#fff') : colors.textMuted} />
              <T variant="label" color={on ? (wide ? colors.royal : '#fff') : colors.text} style={{ fontFamily: on ? fonts.semibold : fonts.medium, fontSize: 14, flex: wide ? 1 : undefined }}>
                {t(n.label)}
              </T>
              {n.count ? (
                <View style={styles.badge}>
                  <T variant="caption" color="#fff" style={{ fontSize: 11 }}>
                    {ar(n.count)}
                  </T>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );

  const body = (
    <View style={{ gap: 16, flex: 1, minWidth: 0 }}>
      {sec === 'apps' ? <Applications /> : null}
      {sec === 'photos' ? <Photos /> : null}
      {sec === 'disputes' ? <Disputes /> : null}
      {sec === 'reviews' ? <Imports /> : null}
      {sec === 'dana' ? <Dana /> : null}
      {sec === 'founding' ? <Founding /> : null}
      {sec === 'articles' ? <Articles /> : null}
      {sec === 'admins' ? <Admins /> : null}
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.bg }} edges={['top']}>
      <View style={styles.top}>
        <View style={[{ width: '100%', maxWidth: 1240, alignSelf: 'center', paddingHorizontal: wide ? 32 : 20 }]}>
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <T variant="title" color="#FAF6EE">
                {t('لوحة الإدارة')}
              </T>
              <T variant="caption" color="#C9D4EC">
                {t('مرحبًا {0} · {1}', { 0: me?.name ?? '', 1: me?.role === 'owner' ? t('المالك') : t('مشرف') })}
              </T>
            </View>
            <Button title={t('خروج')} kind="outlineLight" small onPress={() => { store.signOut(); router.replace('/'); }} />
          </Row>
        </View>
      </View>
      {wide ? (
        <ScrollView contentContainerStyle={{ paddingVertical: 28 }}>
          <View style={{ width: '100%', maxWidth: 1240, alignSelf: 'center', paddingHorizontal: 32, flexDirection: 'row', gap: 28, alignItems: 'flex-start' }}>
            {nav}
            {body}
          </View>
        </ScrollView>
      ) : (
        <>
          <View style={{ paddingVertical: 12 }}>{nav}</View>
          <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 4, paddingBottom: 60 }}>{body}</ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

function Section({ title, sub, children, right }: { title: string; sub?: string; children: ReactNode; right?: ReactNode }) {
  return (
    <View style={{ gap: 14 }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          <T variant="title" style={{ fontSize: 24 }}>
            {title}
          </T>
          {sub ? (
            <T color={colors.textMuted} style={{ fontSize: 14, lineHeight: 22 }}>
              {sub}
            </T>
          ) : null}
        </View>
        {right}
      </Row>
      {children}
    </View>
  );
}

function KV({ k, v }: { k: string; v: string }) {
  return (
    <Row gap={6} style={{ flexWrap: 'wrap' }}>
      <T variant="caption" color={colors.textMuted} style={{ fontSize: 13 }}>
        {k}:
      </T>
      <T style={{ fontSize: 13.5 }}>{v}</T>
    </Row>
  );
}

/* ---------- Vendor applications ---------- */

function Applications() {
  const store = useStore();
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [filter, setFilter] = useState<VendorApplication['status']>('pending');
  const list = store.applications.filter((a) => a.status === filter);
  const STATUS: Record<VendorApplication['status'], string> = { pending: 'بانتظار المراجعة', more_info: 'طُلبت معلومات', approved: 'مقبول', rejected: 'مرفوض' };
  return (
    <Section title={t('طلبات الانضمام')} sub={t('تحققوا من الترخيص وتاريخه وصور المقر والأعمال قبل القبول.')}>
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {(Object.keys(STATUS) as VendorApplication['status'][]).map((s) => (
          <Chip key={s} label={`${t(STATUS[s])} (${ar(store.applications.filter((a) => a.status === s).length)})`} selected={filter === s} onPress={() => setFilter(s)} />
        ))}
      </Row>
      {list.length === 0 ? (
        <T color={colors.textMuted}>{t('لا توجد طلبات هنا.')}</T>
      ) : null}
      {list.map((a) => {
        const expired = a.licenceExpiry && a.licenceExpiry < new Date().toISOString().slice(0, 10);
        const problems = [
          !a.licenceNumber ? t('لا يوجد رقم ترخيص') : '',
          !a.licenceDoc ? t('لم تُرفع صورة الترخيص') : '',
          expired ? t('الترخيص منتهٍ') : '',
          a.businessPhotos < 2 ? t('صور المقر أقل من ٢') : '',
          a.workPhotos < 5 ? t('صور الأعمال أقل من ٥') : '',
        ].filter(Boolean);
        return (
          <Card key={a.id} style={{ gap: 8 }}>
            <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <View style={{ flex: 1, gap: 4 }}>
                <T variant="heading">{a.business}</T>
                <Row gap={6} style={{ flexWrap: 'wrap' }}>
                  {a.categories.map((c) => (
                    <Tag key={c} label={t(categoryById(c)?.name ?? c)} tone="grey" />
                  ))}
                  {a.womenRun ? <Tag label={t('إدارة وطاقم نسائي')} icon="woman" tone="pink" /> : null}
                </Row>
              </View>
              <T variant="caption" color={colors.textMuted}>
                {bookingDate(a.submittedAt)}
              </T>
            </Row>
            <KV k={t('المالك')} v={a.ownerName} />
            <KV k={t('التواصل')} v={`${a.phone} · ${a.email}`} />
            <KV k={t('المدينة')} v={t(cityById(a.cityId)?.name ?? '')} />
            <KV k={t('الترخيص')} v={`${t(LICENCE_KINDS.find((k) => k.id === a.licenceKind)?.label ?? '')} · ${a.licenceNumber || '—'} · ${t('ينتهي')} ${a.licenceExpiry ? bookingDate(a.licenceExpiry) : '—'}`} />
            <KV k={t('الصور')} v={t('{0} للمقر، {1} للأعمال', { 0: ar(a.businessPhotos), 1: ar(a.workPhotos) })} />
            <T color={colors.body} style={{ fontSize: 14 }}>
              {a.short}
            </T>
            {a.photos?.length ? (
              <Row gap={6} style={{ flexWrap: 'wrap' }}>
                {a.photos.map((u, i) => (
                  <Image key={i} source={{ uri: u }} style={{ width: 64, height: 64, borderRadius: 8 }} />
                ))}
              </Row>
            ) : null}
            {a.reply ? <KV k={t('رد مقدم الخدمة')} v={a.reply} /> : null}
            {problems.length ? (
              <View style={styles.warn}>
                <Ionicons name="warning-outline" size={16} color={colors.crimson} />
                <T variant="caption" color={colors.crimson} style={{ flex: 1, fontSize: 13 }}>
                  {problems.join(' · ')}
                </T>
              </View>
            ) : (
              <View style={[styles.warn, { backgroundColor: colors.primarySoft }]}>
                <Ionicons name="checkmark-circle-outline" size={16} color={colors.primary} />
                <T variant="caption" color={colors.primary} style={{ flex: 1, fontSize: 13 }}>
                  {t('كل المستندات المطلوبة مرفقة')}
                </T>
              </View>
            )}
            {a.note ? <KV k={t('ملاحظة')} v={a.note} /> : null}
            {a.vendorId ? (
              <Button title={t('عرض صفحته')} kind="ghost" small icon="open-outline" onPress={() => router.push(`/vendor/${a.vendorId}`)} />
            ) : null}
            {a.status === 'pending' || a.status === 'more_info' ? (
              <>
                <Field value={notes[a.id] ?? ''} onChangeText={(x) => setNotes({ ...notes, [a.id]: x })} placeholder={t('ملاحظة لمقدم الخدمة (اختياري)')} />
                <Row gap={8} style={{ flexWrap: 'wrap' }}>
                  <Button title={t('قبول ونشر الصفحة')} icon="checkmark" small disabled={problems.length > 0} onPress={() => store.reviewApplication(a.id, 'approved', notes[a.id])} />
                  <Button title={t('طلب معلومات')} kind="outline" small onPress={() => store.reviewApplication(a.id, 'more_info', notes[a.id] || t('نرجو إرفاق المستندات الناقصة.'))} />
                  <Button title={t('رفض')} kind="danger" small onPress={() => store.reviewApplication(a.id, 'rejected', notes[a.id])} />
                </Row>
              </>
            ) : null}
          </Card>
        );
      })}
    </Section>
  );
}

/* ---------- Photos waiting for review ---------- */

function Photos() {
  const store = useStore();
  const vendorUploads = Object.entries(store.vendorEdits).flatMap(([vendorId, e]) =>
    (e.uploads ?? []).filter((u) => u.status === 'pending').map((u) => ({ vendorId, u })),
  );
  const fromCouples = store.couplePhotos.filter((p) => p.status === 'pending');
  return (
    <Section title={t('الصور')} sub={t('تظهر الصور للعرسان بعد موافقتكم. ارفضوا أي صورة يظهر فيها أشخاص دون موافقتهم، أو منقولة من غير صاحبها.')}>
      {vendorUploads.length + fromCouples.length === 0 ? <T color={colors.textMuted}>{t('لا توجد صور بانتظار المراجعة.')}</T> : null}
      {vendorUploads.map(({ vendorId, u }) => (
        <Card key={u.id} style={{ gap: 8 }}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Image source={{ uri: u.uri }} style={{ width: 110, height: 110, borderRadius: 10, backgroundColor: colors.surfaceAlt }} />
            <View style={{ flex: 1, gap: 4 }}>
              <T variant="heading">{store.getVendor(vendorId)?.name}</T>
              <T variant="caption" color={colors.textMuted}>
                {t('صورة من مقدم الخدمة')}
              </T>
              {u.showsPeople ? (
                <Tag label={u.consent ? t('يظهر أشخاص · أكّد وجود موافقتهم') : t('يظهر أشخاص دون تأكيد موافقتهم')} tone={u.consent ? 'gold' : 'crimson'} />
              ) : (
                <Tag label={t('بدون أشخاص')} tone="grey" />
              )}
            </View>
          </Row>
          <Row gap={8}>
            <Button title={t('نشر')} icon="checkmark" small onPress={() => store.reviewVendorUpload(vendorId, u.id, true)} />
            <Button title={t('رفض')} kind="danger" small onPress={() => store.reviewVendorUpload(vendorId, u.id, false)} />
          </Row>
        </Card>
      ))}
      {fromCouples.map((p) => (
        <Card key={p.id} style={{ gap: 8 }}>
          <Row gap={12} style={{ alignItems: 'flex-start' }}>
            <Image source={{ uri: p.uri }} style={{ width: 110, height: 110, borderRadius: 10, backgroundColor: colors.surfaceAlt }} />
            <View style={{ flex: 1, gap: 4 }}>
              <T variant="heading">{store.getVendor(p.vendorId)?.name}</T>
              <T variant="caption" color={colors.textMuted}>
                {t('صورة من العرسان: {0}', { 0: p.author })}
              </T>
            </View>
          </Row>
          <Row gap={8}>
            <Button title={t('نشر')} icon="checkmark" small onPress={() => store.reviewCouplePhoto(p.id, true)} />
            <Button title={t('رفض')} kind="danger" small onPress={() => store.reviewCouplePhoto(p.id, false)} />
          </Row>
        </Card>
      ))}
    </Section>
  );
}

/* ---------- Disputes ---------- */

function Disputes() {
  const store = useStore();
  const escalated = store.bookingList.filter((b) => b.problem && b.problem.status === 'with_admin');
  const waiting = store.bookingList.filter((b) => b.problem && b.problem.status === 'with_vendor');
  const reported = store.reviews.filter((r) => r.dispute === 'under_review');
  return (
    <Section title={t('البلاغات والنزاعات')} sub={t('تصلكم مشكلات الحجز فقط بعد أن يعجز مقدم الخدمة عن حلها، وتصلكم التقييمات التي أبلغ عنها مقدمو الخدمات.')}>
      <T variant="heading">{t('مشكلات حجز مرفوعة إليكم ({0})', { 0: ar(escalated.length) })}</T>
      {escalated.length === 0 ? <T color={colors.textMuted}>{t('لا شيء الآن.')}</T> : null}
      {escalated.map((b) => {
        const v = store.getVendor(b.vendorId);
        return (
          <Card key={b.id} style={{ gap: 6 }}>
            <T variant="label" weight="semibold">
              {b.coupleName} ← {v?.name}
            </T>
            <KV k={t('السبب')} v={t(PROBLEM_REASONS.find((r) => r.id === b.problem?.reason)?.label ?? '')} />
            {b.problem?.note ? <KV k={t('التفاصيل')} v={b.problem.note} /> : null}
            <KV k={t('الحجز')} v={`${t(b.packageName)} · ${bookingDate(b.date)} · ${formatPrice(b.price, currencyOfCity(v?.cityId ?? 'riyadh'))}`} />
            <Row gap={8}>
              <Button title={t('قراءة المحادثة')} kind="outline" small onPress={() => router.push(`/chat/${b.vendorId}`)} />
              <Button title={t('إغلاق كمحلول')} small onPress={() => store.resolveProblem(b.id)} />
            </Row>
          </Card>
        );
      })}
      {waiting.length ? (
        <T variant="caption" color={colors.textMuted}>
          {t('{0} بلاغات أخرى ما زالت لدى مقدمي الخدمات.', { 0: ar(waiting.length) })}
        </T>
      ) : null}
      <T variant="heading" style={{ marginTop: 8 }}>
        {t('تقييمات أبلغ عنها مقدمو الخدمات ({0})', { 0: ar(reported.length) })}
      </T>
      {reported.length === 0 ? <T color={colors.textMuted}>{t('لا شيء الآن.')}</T> : null}
      {reported.map((r) => (
        <Card key={r.id} style={{ gap: 6 }}>
          <Row gap={8}>
            <T variant="label" weight="semibold">
              {store.getVendor(r.vendorId)?.name}
            </T>
            <Stars value={r.rating} size={12} />
          </Row>
          <T style={{ fontSize: 14 }}>{r.body}</T>
          <T variant="caption" color={colors.textMuted}>
            {r.author} · {r.source === 'imported' ? t('مستورد') : t('حجز مؤكد')}
          </T>
          <Row gap={8}>
            <Button title={t('إبقاء التقييم')} kind="outline" small onPress={() => store.settleDispute(r.id, false)} />
            <Button title={t('حذف التقييم')} kind="danger" small onPress={() => store.settleDispute(r.id, true)} />
          </Row>
        </Card>
      ))}
    </Section>
  );
}

/* ---------- Imported reviews ---------- */

function Imports() {
  const store = useStore();
  const pending = store.importedReviews.filter((r) => r.status === 'pending');
  return (
    <Section title={t('التقييمات المستوردة')} sub={t('اتصلوا بالعميل على رقمه للتأكد قبل النشر. لكل مقدم خدمة ٥ تقييمات مستوردة كحد أقصى، وتظهر معلَّمة.')}>
      {pending.length === 0 ? <T color={colors.textMuted}>{t('لا شيء الآن.')}</T> : null}
      {pending.map((r) => (
        <Card key={r.id} style={{ gap: 6 }}>
          <Row gap={8}>
            <T variant="label" weight="semibold">
              {store.getVendor(r.vendorId)?.name}
            </T>
            <Stars value={r.rating} size={12} />
          </Row>
          <T style={{ fontSize: 14 }}>{r.body}</T>
          <KV k={t('العميل')} v={`${r.clientName} · ${r.clientPhone}`} />
          <KV k={t('تاريخ المناسبة')} v={r.eventDate ? bookingDate(r.eventDate) : '—'} />
          <Row gap={8}>
            <Button title={t('تحققنا، انشروه')} icon="checkmark" small onPress={() => store.reviewImported(r.id, true)} />
            <Button title={t('رفض')} kind="danger" small onPress={() => store.reviewImported(r.id, false)} />
          </Row>
        </Card>
      ))}
    </Section>
  );
}

/* ---------- al-Dana ---------- */

function Dana() {
  const store = useStore();
  const year = honorYear();
  const count = store.allVendors.filter((v) => store.honorsFor(v.id).includes(year)).length;
  const announced = store.announced.includes(year);
  return (
    <Section title={t('الدانة')} sub={t('يمنحها المشرف يدويًا، ويُعلَن عنها في بداية السنة التالية برسالة لمقدمي الخدمات ومقال لكل دولة.')}>
      <Card style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <Pearl size={44} />
        <View style={{ flex: 1, gap: 4 }}>
          <T variant="heading">{t('الدانة {0}', { 0: ar(year) })}</T>
          <T color={colors.textMuted}>{t('{0} من مقدمي الخدمات حتى الآن', { 0: ar(count) })}</T>
        </View>
        <Button title={t('منح وسحب')} kind="outline" small onPress={() => router.push('/admin/honors')} />
      </Card>
      <Card style={{ gap: 10 }}>
        <T variant="heading">{t('الإعلان')}</T>
        {announced ? (
          <>
            <T color={colors.primary}>{t('أُعلنت الدانة {0}: نُشرت المقالات وأُرسلت رسائل البريد لمقدمي الخدمات.', { 0: ar(year) })}</T>
            <Button title={t('عرض المقالات')} kind="outline" small onPress={() => router.push('/articles')} />
          </>
        ) : (
          <>
            <T color={colors.body} style={{ fontSize: 14, lineHeight: 23 }}>
              {t('عند الإعلان ننشر مقالًا لكل دولة فيها حاصلون على الدانة، ونرسل بريدًا لكل مقدم خدمة حصل عليها.')}
            </T>
            <Button title={t('إعلان الدانة {0}', { 0: ar(year) })} icon="megaphone-outline" kind="gold" disabled={count === 0} onPress={() => store.announceHonors(year)} />
          </>
        )}
      </Card>
    </Section>
  );
}

/* ---------- Founding vendors ---------- */

function Founding() {
  const store = useStore();
  const [region, setRegion] = useState<RegionId>(store.region);
  const [cityId, setCityId] = useState(citiesIn(store.region)[0].id);
  const list = store.allVendors.filter((v) => v.cityId === cityId);
  const used = list.filter((v) => store.isFounding(v.id)).length;
  return (
    <Section title={t('المؤسسون')} sub={t('شارة «من المؤسسين» لأول {0} مقدم خدمة تختارونهم بأنفسكم في كل مدينة.', { 0: ar(FOUNDING_MAX) })}>
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {REGIONS.map((r) => (
          <Chip key={r.id} label={t(r.name)} selected={region === r.id} onPress={() => { setRegion(r.id); setCityId(citiesIn(r.id)[0].id); }} />
        ))}
      </Row>
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {citiesIn(region).map((c) => (
          <Chip key={c.id} label={t(c.name)} icon="location" selected={cityId === c.id} onPress={() => setCityId(c.id)} />
        ))}
      </Row>
      <T variant="label">{t('{0} من {1} مقاعد مستخدمة', { 0: ar(used), 1: ar(FOUNDING_MAX) })}</T>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {list.length === 0 ? <T color={colors.textMuted}>{t('لا يوجد مقدمو خدمات في هذه المدينة بعد.')}</T> : null}
        {list.map((v, i) => {
          const on = store.isFounding(v.id);
          return (
            <Row key={v.id} gap={10} style={[{ paddingVertical: 10 }, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <T variant="label" weight="semibold">
                  {v.name}
                </T>
                <T variant="caption" color={colors.textMuted}>
                  {t(categoryById(v.categoryId)?.name ?? '')}
                </T>
              </View>
              <Button
                title={on ? t('إزالة الشارة') : t('منح الشارة')}
                kind={on ? 'ghost' : 'outline'}
                small
                disabled={!on && used >= FOUNDING_MAX}
                onPress={() => store.setFounding(v.id, !on)}
              />
            </Row>
          );
        })}
      </Card>
    </Section>
  );
}

/* ---------- Articles ---------- */

function Articles() {
  const store = useStore();
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [body, setBody] = useState('');
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState<'team' | 'journalist'>('team');
  const [kind, setKind] = useState<'guide' | 'tradition'>('guide');
  const [done, setDone] = useState(false);
  const ok = title.trim() && summary.trim() && body.trim();
  const publish = () => {
    const same = (s: string) => ({ ar: s, en: s, fr: s });
    store.publishArticle({
      id: `a-${Date.now()}`,
      kind,
      author: author.trim() || t('فريق myzaffah'),
      authorRole: role,
      date: new Date().toISOString().slice(0, 10),
      title: same(title.trim()),
      summary: same(summary.trim()),
      body: body.trim().split(/\n\s*\n/).map(same),
    });
    setTitle('');
    setSummary('');
    setBody('');
    setDone(true);
  };
  return (
    <Section title={t('كتابة مقال')} sub={t('يكتب المقالات فريق myzaffah والصحفيون الضيوف. اكتبوا بالعربية الفصحى.')} right={<Button title={t('كل المقالات')} kind="ghost" small onPress={() => router.push('/articles')} />}>
      <Card style={{ gap: 12 }}>
        <Row gap={6} style={{ flexWrap: 'wrap' }}>
          <Chip label={t('دليل')} selected={kind === 'guide'} onPress={() => setKind('guide')} />
          <Chip label={t('عادات وتقاليد')} selected={kind === 'tradition'} onPress={() => setKind('tradition')} />
          <View style={{ width: 12 }} />
          <Chip label={t('فريق myzaffah')} selected={role === 'team'} onPress={() => setRole('team')} />
          <Chip label={t('صحفي ضيف')} selected={role === 'journalist'} onPress={() => setRole('journalist')} />
        </Row>
        {role === 'journalist' ? <Field label={t('اسم الكاتب')} value={author} onChangeText={setAuthor} /> : null}
        <Field label={t('العنوان')} value={title} onChangeText={(x) => { setTitle(x); setDone(false); }} />
        <Field label={t('ملخص في سطرين')} value={summary} onChangeText={setSummary} multiline />
        <Field label={t('نص المقال')} value={body} onChangeText={setBody} multiline hint={t('اتركوا سطرًا فارغًا بين الفقرات.')} style={{ minHeight: 200 }} />
        <Button title={t('نشر المقال')} icon="send" kind="gold" disabled={!ok} onPress={publish} />
        {done ? <T color={colors.primary}>{t('نُشر المقال في صفحة المقالات.')}</T> : null}
      </Card>
      {store.customArticles.length ? (
        <Card style={{ gap: 6 }}>
          <T variant="heading">{t('مقالات نشرتموها')}</T>
          {store.customArticles.map((a) => (
            <Pressable key={a.id} onPress={() => router.push(`/articles/${a.id}`)}>
              <T color={colors.royal}>{a.title[getLang()]}</T>
            </Pressable>
          ))}
        </Card>
      ) : null}
    </Section>
  );
}

/* ---------- Admins ---------- */

function Admins() {
  const store = useStore();
  const sess = store.session;
  const me = sess?.kind === 'admin' ? store.admins.find((a) => a.id === sess.adminId) : undefined;
  const owner = me?.role === 'owner';
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim());
  return (
    <Section title={t('المشرفون')} sub={t('المالك وحده يضيف المشرفين ويزيلهم.')}>
      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {store.admins.map((a, i) => (
          <Row key={a.id} gap={10} style={[{ paddingVertical: 10 }, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <View style={styles.avatar}>
              <T color="#fff" style={{ fontFamily: fonts.bold }}>
                {a.name.slice(0, 1).toUpperCase()}
              </T>
            </View>
            <View style={{ flex: 1 }}>
              <T variant="label" weight="semibold">
                {a.name}
              </T>
              <T variant="caption" color={colors.textMuted}>
                {a.contact}
              </T>
            </View>
            <Tag label={a.role === 'owner' ? t('المالك') : t('مشرف')} tone={a.role === 'owner' ? 'gold' : 'royal'} />
            {owner && a.role !== 'owner' ? <Button title={t('إزالة')} kind="ghost" small onPress={() => store.removeAdmin(a.id)} /> : null}
          </Row>
        ))}
      </Card>
      {owner ? (
        <Card style={{ gap: 10 }}>
          <T variant="heading">{t('إضافة مشرف')}</T>
          <Field label={t('الاسم')} value={name} onChangeText={setName} />
          <Field
            label={backendEnabled ? t('البريد الإلكتروني') : t('الجوال أو البريد الإلكتروني')}
            value={contact}
            onChangeText={setContact}
            autoCapitalize="none"
          />
          {addError ? <T color={colors.crimson}>{addError}</T> : null}
          <Button
            title={t('إضافة')}
            icon="person-add-outline"
            disabled={!name.trim() || (backendEnabled ? !emailOk : contact.trim().length < 6)}
            onPress={async () => {
              setAddError(null);
              if (backendEnabled) {
                const err = await addServerAdmin(name, contact);
                if (err) {
                  setAddError(/duplicate/i.test(err) ? t('هذا البريد في القائمة بالفعل.') : t('تعذر الحفظ على الخادم. حاولوا مرة أخرى.'));
                  return;
                }
                const list = await loadServerAdmins();
                if (list) store.replaceAdmins(list);
                setName('');
                setContact('');
                return;
              }
              store.addAdmin(name.trim(), contact.trim());
              setName('');
              setContact('');
            }}
          />
          <T variant="caption" color={colors.textMuted}>
            {t('يدخل المشرف الجديد برمز تحقق يُرسل إلى جواله أو بريده.')}
          </T>
        </Card>
      ) : null}
    </Section>
  );
}

const styles = StyleSheet.create({
  top: { backgroundColor: colors.royalDeep, paddingVertical: 18 },
  side: { width: 260, backgroundColor: colors.surface, borderRadius: radius.xl, borderWidth: 1, borderColor: colors.border, padding: 10, position: 'sticky' as 'relative', top: 24 },
  navItem: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, paddingHorizontal: 12, borderRadius: 12 },
  navOn: { backgroundColor: colors.royalSoft },
  navChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 20, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  navChipOn: { backgroundColor: colors.royal, borderColor: colors.royal },
  badge: { minWidth: 20, height: 20, borderRadius: 10, backgroundColor: colors.crimson, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  warn: { flexDirection: 'row', gap: 8, backgroundColor: colors.crimsonSoft, borderRadius: 10, padding: 10, alignItems: 'center' },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.royal, alignItems: 'center', justifyContent: 'center' },
});
