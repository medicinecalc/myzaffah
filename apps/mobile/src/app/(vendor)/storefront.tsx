import { t } from '../../lib/i18n';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Checkbox, Chip, Field, PageTitle, Photo, Row, Screen, T, Tag } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { MAX_IMPORTED_REVIEWS } from '../../data/admin';
import { MAX_PHOTOS } from '../../data/vendors';
import { ar } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

const SHORT_MAX = 150;

/** The vendor edits their listing text and uploads photos and videos. */
export default function Storefront() {
  const store = useStore();
  const { session, getVendor, vendorEdits, updateVendorShort, addVendorUpload } = store;
  const vendor = session?.kind === 'vendor' ? getVendor(session.vendorId) : undefined;
  const [short, setShort] = useState(vendor?.short ?? '');
  const [saved, setSaved] = useState(false);
  const [showsPeople, setShowsPeople] = useState<boolean | null>(null);
  const [consent, setConsent] = useState(false);
  const [links, setLinks] = useState<string[]>(vendor?.videoLinks ?? []);
  const [newLink, setNewLink] = useState('');
  const [policy, setPolicy] = useState(vendor?.policy ?? '');
  const [onRequest, setOnRequest] = useState(!!vendor?.priceOnRequest);
  const [detailsSaved, setDetailsSaved] = useState(false);
  const [imp, setImp] = useState({ name: '', phone: '', date: '', rating: 5, body: '' });
  const [impMsg, setImpMsg] = useState('');
  if (!vendor) return null;
  const photoCount = vendor.media.length + (vendorEdits[vendor.id]?.uploads ?? []).filter((u) => u.status === 'pending').length;
  const full = photoCount >= MAX_PHOTOS;
  const imports = store.importedReviews.filter((r) => r.vendorId === vendor.id);
  const usedImports = imports.filter((r) => r.status !== 'rejected').length;
  const linkOk = /^https:\/\/\S+\.\S+/.test(newLink.trim());
  const saveDetails = () => {
    store.updateVendorDetails(vendor.id, { videoLinks: links, policy: policy.trim(), priceOnRequest: onRequest });
    setDetailsSaved(true);
  };
  const submitImport = () => {
    const ok = store.importReview({ vendorId: vendor.id, clientName: imp.name.trim(), clientPhone: imp.phone.trim(), eventDate: imp.date.trim(), rating: imp.rating, body: imp.body.trim() });
    setImpMsg(ok ? t('أرسلنا التقييم للمراجعة. سنتواصل مع العميل للتحقق قبل نشره.') : t('وصلتم إلى الحد الأقصى ({0} تقييمات).', { 0: ar(MAX_IMPORTED_REVIEWS) }));
    if (ok) setImp({ name: '', phone: '', date: '', rating: 5, body: '' });
  };
  const cat = categoryById(vendor.categoryId);
  const uploads = vendorEdits[vendor.id]?.uploads ?? [];
  const canUpload = showsPeople === false || (showsPeople === true && consent);

  const upload = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    const a = res.canceled ? undefined : res.assets[0];
    if (!a) return;
    addVendorUpload(vendor.id, { uri: a.uri, kind: 'photo', showsPeople: !!showsPeople, consent });
    setShowsPeople(null);
    setConsent(false);
  };

  return (
    <Screen>
      <PageTitle title={t('صفحتي')} subtitle={t('ما يراه العرسان عنكم في القائمة وفي صفحتكم')} />

      <Card>
        <T variant="heading">{t('الوصف القصير')}</T>
        <T variant="caption" color={colors.textMuted}>
          {t('يظهر تحت اسمكم في قائمة {0}.', { 0: t(cat?.name ?? '') })}
        </T>
        <Field
          label=""
          value={short}
          onChangeText={(t) => {
            setShort(t.slice(0, SHORT_MAX));
            setSaved(false);
          }}
          multiline
          hint={t('{0} / {1} حرف', { 0: ar(short.length), 1: ar(SHORT_MAX) })}
        />
        <Button
          title={saved ? t('تم الحفظ') : t('حفظ')}
          icon={saved ? 'checkmark' : 'save'}
          disabled={!short.trim() || saved}
          onPress={() => {
            updateVendorShort(vendor.id, short.trim());
            setSaved(true);
          }}
        />
      </Card>

      <Card>
        <T variant="heading">{t('إضافة صورة')}</T>
        <T variant="label">{t('هل يظهر في الصورة أي شخص؟')}</T>
        <Row>
          <Chip label={t('لا، بدون أشخاص')} selected={showsPeople === false} onPress={() => setShowsPeople(false)} />
          <Chip label={t('نعم، يظهر أشخاص')} selected={showsPeople === true} onPress={() => setShowsPeople(true)} />
        </Row>
        {showsPeople ? (
          <View style={{ backgroundColor: colors.roseSoft, padding: space.md, borderRadius: radius.md, gap: space.sm }}>
            <T variant="caption">
              {t('يُمنع نشر صور أشخاص، خاصة النساء، دون موافقتهم. المخالفة قد تؤدي إلى حظر الحساب.')}
            </T>
            <Checkbox checked={consent} onPress={() => setConsent((c) => !c)} label={t('لدي موافقة كل من يظهر في هذه الصورة على نشرها')} />
          </View>
        ) : null}
        <Button title={t('اختيار من الجهاز')} icon="cloud-upload-outline" kind="dashed" disabled={!canUpload || full} onPress={upload} />
        <T variant="caption" color={full ? colors.crimson : colors.textMuted}>
          {full ? t('وصلتم إلى الحد الأقصى ({0} صورة). احذفوا صورة لإضافة أخرى.', { 0: ar(MAX_PHOTOS) }) : t('{0} من {1} صورة', { 0: ar(photoCount), 1: ar(MAX_PHOTOS) })}
        </T>
        <T variant="caption" color={colors.textMuted}>
          {t('يراجع فريقنا كل صورة قبل ظهورها للعرسان.')}
        </T>
      </Card>

      {uploads.length ? (
        <Card>
          <T variant="heading">{t('بانتظار المراجعة')}</T>
          <Row style={{ flexWrap: 'wrap' }}>
            {uploads.map((u) => (
              <View key={u.id} style={{ width: 90, gap: 4 }}>
                <Photo seed={u.seed} uri={u.kind === 'photo' ? u.uri : undefined} video={u.kind === 'video'} style={{ width: 90, height: 90 }} />
                <Tag label={u.status === 'pending' ? t('قيد المراجعة') : t('منشورة')} tone={u.status === 'pending' ? 'gold' : 'green'} />
              </View>
            ))}
          </Row>
        </Card>
      ) : null}

      <Card>
        <T variant="heading">{t('مقاطع الفيديو')}</T>
        <T variant="caption" color={colors.textMuted}>
          {t('أضيفوا روابط من يوتيوب أو إنستغرام أو تيك توك أو فيميو، وتظهر في صفحتكم.')}
        </T>
        {links.map((l) => (
          <Row key={l} gap={8}>
            <T style={{ flex: 1, fontSize: 13.5, writingDirection: 'ltr' }} numberOfLines={1}>
              {l}
            </T>
            <Button title={t('حذف')} kind="ghost" small onPress={() => { setLinks((x) => x.filter((y) => y !== l)); setDetailsSaved(false); }} />
          </Row>
        ))}
        <Row gap={8} style={{ alignItems: 'flex-end' }}>
          <View style={{ flex: 1 }}>
            <Field value={newLink} onChangeText={setNewLink} autoCapitalize="none" placeholder="https://www.youtube.com/watch?v=…" />
          </View>
          <Button title={t('إضافة')} small disabled={!linkOk} onPress={() => { setLinks((x) => [...x, newLink.trim()]); setNewLink(''); setDetailsSaved(false); }} />
        </Row>
      </Card>

      <Card>
        <T variant="heading">{t('الأسعار وسياسة الإلغاء')}</T>
        <Checkbox
          checked={onRequest}
          onPress={() => { setOnRequest((x) => !x); setDetailsSaved(false); }}
          label={t('إخفاء الأسعار وعرض «السعر عند الطلب»')}
        />
        <Field
          label={t('سياسة الإلغاء والاسترجاع')}
          value={policy}
          onChangeText={(x) => { setPolicy(x); setDetailsSaved(false); }}
          multiline
          hint={t('يقرؤها العرسان ويوافقون عليها قبل تأكيد كل حجز.')}
        />
        <Button title={detailsSaved ? t('تم الحفظ') : t('حفظ')} icon={detailsSaved ? 'checkmark' : 'save'} disabled={detailsSaved || !policy.trim()} onPress={saveDetails} />
      </Card>

      <Card>
        <T variant="heading">{t('تقييمات عملائكم السابقين')}</T>
        <T variant="caption" color={colors.textMuted} style={{ lineHeight: 20 }}>
          {t('يمكنكم استيراد حتى {0} تقييمات من عملاء قبل انضمامكم. نتواصل مع كل عميل للتحقق، وتظهر معلَّمة بأنها «مستوردة».', { 0: ar(MAX_IMPORTED_REVIEWS) })}
        </T>
        <T variant="label">{t('استخدمتم {0} من {1}', { 0: ar(usedImports), 1: ar(MAX_IMPORTED_REVIEWS) })}</T>
        {imports.map((r) => (
          <Row key={r.id} gap={8}>
            <T style={{ flex: 1, fontSize: 13.5 }} numberOfLines={1}>
              {r.clientName} · {ar(r.rating)}★
            </T>
            <Tag label={r.status === 'pending' ? t('قيد التحقق') : r.status === 'approved' ? t('منشور') : t('مرفوض')} tone={r.status === 'approved' ? 'green' : r.status === 'pending' ? 'gold' : 'grey'} />
          </Row>
        ))}
        {usedImports < MAX_IMPORTED_REVIEWS ? (
          <View style={{ gap: 10 }}>
            <Field label={t('اسم العميل')} value={imp.name} onChangeText={(x) => setImp({ ...imp, name: x })} />
            <Field label={t('جوال العميل للتحقق')} value={imp.phone} onChangeText={(x) => setImp({ ...imp, phone: x })} keyboardType="phone-pad" />
            <Field label={t('تاريخ المناسبة')} value={imp.date} onChangeText={(x) => setImp({ ...imp, date: x })} placeholder="2026-05-20" />
            <Row gap={6}>
              {[5, 4, 3, 2, 1].map((n) => (
                <Chip key={n} label={`${ar(n)}★`} selected={imp.rating === n} onPress={() => setImp({ ...imp, rating: n })} />
              ))}
            </Row>
            <Field label={t('نص التقييم')} value={imp.body} onChangeText={(x) => setImp({ ...imp, body: x })} multiline />
            <Button
              title={t('إرسال للتحقق')}
              kind="outline"
              disabled={!imp.name.trim() || imp.phone.trim().length < 8 || !imp.body.trim()}
              onPress={submitImport}
            />
          </View>
        ) : null}
        {impMsg ? (
          <T variant="caption" color={colors.primary}>
            {impMsg}
          </T>
        ) : null}
      </Card>

      <Card>
        <T variant="heading">{t('المعرض الحالي ({0})', { 0: ar(vendor.media.length) })}</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {vendor.media.map((m) => (
            <Photo key={m.id} seed={m.seed} uri={m.uri} icon={cat?.icon} video={m.kind === 'video'} rounded={12} style={{ width: 96, height: 96 }} />
          ))}
        </Row>
      </Card>
    </Screen>
  );
}
