import { getLang, t } from '../../lib/i18n';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { AuthShell } from '../../components/AuthShell';
import { Button, Card, Checkbox, Chip, Empty, Field, Header, Row, Screen, T } from '../../components/ui';
import { LICENCE_KINDS } from '../../data/admin';
import { CATEGORIES } from '../../data/categories';
import { REGIONS, citiesIn } from '../../data/regions';
import { MAX_PHOTOS, type LicenceKind } from '../../data/vendors';
import { ar, toWesternDigits } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

const SHORT_MAX = 150;

const GUIDELINES = [
  'إتمام كل اتفاق وحجز داخل myzaffah، وعدم طلب التواصل خارجه قبل تأكيد الحجز.',
  'أسعار وباقات حقيقية ومحدَّثة، ووضوح ما يشمله كل سعر.',
  'الرد على الرسائل خلال ٤٨ ساعة.',
  'صور حقيقية من أعمالكم، دون صور منقولة من غيركم.',
  'موافقة كل من يظهر في الصور قبل نشرها، وأنتم المسؤولون عنها.',
  'سياسة إلغاء واضحة تلتزمون بها مع كل حجز.',
];

/** Vendor application: a licensed business only. An admin checks everything before the page goes live. */
export default function VendorApply() {
  const { application, submitVendorApplication, signInVendor } = useStore();
  const [business, setBusiness] = useState('');
  const [owner, setOwner] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState('');
  const [cats, setCats] = useState<string[]>([]);
  const [region, setRegion] = useState(REGIONS[0].id);
  const [cityId, setCityId] = useState(citiesIn(REGIONS[0].id)[0].id);
  const [kind, setKind] = useState<LicenceKind>('trade');
  const [number, setNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [licenceDoc, setLicenceDoc] = useState<string | null>(null);
  const [placePhotos, setPlacePhotos] = useState<string[]>([]);
  const [workPhotos, setWorkPhotos] = useState<string[]>([]);
  const [short, setShort] = useState('');
  const [womenRun, setWomenRun] = useState(false);
  const [rules, setRules] = useState<boolean[]>(GUIDELINES.map(() => false));
  const [agree, setAgree] = useState(false);

  if (application === 'submitted') {
    return (
      <Screen>
        <Header title="" onBack={() => router.back()} />
        <Empty icon="hourglass" title={t('استلمنا طلبكم')} body={t('يراجع فريقنا الترخيص وصور النشاط والأعمال خلال ٣ أيام عمل، وتصلكم رسالة عند تفعيل صفحتكم أو إن احتجنا معلومات إضافية.')} />
        <Button
          title={t('تجربة لوحة التحكم (نسخة تجريبية)')}
          kind="outline"
          onPress={() => {
            signInVendor('flor-1', 'demo');
            router.replace('/dashboard');
          }}
        />
      </Screen>
    );
  }

  const pickMany = async (set: (f: (p: string[]) => string[]) => void, max: number) => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.7 });
    if (!res.canceled) set((p) => [...p, ...res.assets.map((a) => a.uri)].slice(0, max));
  };
  const pickDoc = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!res.canceled && res.assets[0]) setLicenceDoc(res.assets[0].uri);
  };

  const phoneOk = toWesternDigits(phone).replace(/\D/g, '').length >= 8;
  const emailOk = /\S+@\S+\.\S+/.test(email);
  const missing: string[] = [];
  if (!business.trim() || !owner.trim()) missing.push(t('اسم النشاط والمالك'));
  if (!phoneOk || !emailOk) missing.push(t('الجوال والبريد'));
  if (!cats.length) missing.push(t('نوع الخدمة'));
  if (!number.trim() || !expiry.trim() || !licenceDoc) missing.push(t('الترخيص وصورته'));
  if (placePhotos.length < 2) missing.push(t('صورتان للمقر'));
  if (workPhotos.length < 5) missing.push(t('٥ صور أعمال'));
  if (!short.trim()) missing.push(t('الوصف القصير'));
  if (!rules.every(Boolean) || !agree) missing.push(t('الموافقة على الإرشادات'));

  const submit = () =>
    submitVendorApplication({
      business: business.trim(),
      ownerName: owner.trim(),
      phone: toWesternDigits(phone),
      email: email.trim(),
      categories: cats,
      cityId,
      licenceKind: kind,
      licenceNumber: number.trim(),
      licenceExpiry: expiry.trim(),
      licenceDoc: !!licenceDoc,
      businessPhotos: placePhotos.length,
      workPhotos: workPhotos.length,
      womenRun,
      short: short.trim(),
      website: website.trim(),
    });

  const thumbs = (list: string[]) => (
    <Row style={{ flexWrap: 'wrap' }}>
      {list.map((u) => (
        <Image key={u} source={{ uri: u }} style={{ width: 64, height: 64, borderRadius: radius.sm }} />
      ))}
    </Row>
  );

  return (
    <AuthShell
      eyebrow={t('لمقدمي الخدمات')}
      title={t('انضموا إلى myzaffah')}
      body={t('أول ١٨٠ يومًا من قبول الطلب مجانًا، ثم رسم شهري رمزي حتى نهاية السنة الأولى. نقبل الأنشطة المرخّصة فقط، ويراجع فريقنا كل طلب قبل نشر الصفحة.')}
    >
      <Card>
        <T variant="heading">{t('١. النشاط والمالك')}</T>
        <Field label={t('اسم النشاط التجاري')} value={business} onChangeText={setBusiness} placeholder={t('مثال: زهور الياسمين')} />
        <Field label={t('اسم المالك أو المسؤول')} value={owner} onChangeText={setOwner} />
        <Field label={t('رقم الجوال')} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder={t('٠٥٠٠٠٠٠٠٠٠')} />
        <Field label={t('البريد الإلكتروني')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="name@example.com" />
        <Field label={t('الموقع أو حساب إنستغرام (اختياري)')} value={website} onChangeText={setWebsite} autoCapitalize="none" />
      </Card>

      <Card>
        <T variant="heading">{t('٢. نوع الخدمة')}</T>
        <T variant="caption" color={colors.textMuted}>
          {t('اختاروا قسمًا أو أكثر')}
        </T>
        <Row style={{ flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={t(c.name)} selected={cats.includes(c.id)} onPress={() => setCats((x) => (x.includes(c.id) ? x.filter((y) => y !== c.id) : [...x, c.id]))} />
          ))}
        </Row>
      </Card>

      <Card>
        <T variant="heading">{t('٣. الموقع')}</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {REGIONS.map((r) => (
            <Chip
              key={r.id}
              label={t(r.name)}
              selected={region === r.id}
              onPress={() => {
                setRegion(r.id);
                setCityId(citiesIn(r.id)[0].id);
              }}
            />
          ))}
        </Row>
        <Row style={{ flexWrap: 'wrap' }}>
          {citiesIn(region).map((c) => (
            <Chip key={c.id} label={t(c.name)} icon="location" selected={cityId === c.id} onPress={() => setCityId(c.id)} />
          ))}
        </Row>
      </Card>

      <Card>
        <T variant="heading">{t('٤. الترخيص')}</T>
        <T variant="caption" color={colors.textMuted}>
          {t('رخصة تجارية حيث تُصدر، وإلا فسجل تجاري أو تصريح بلدية أو رخصة عمل حر سارية.')}
        </T>
        <View style={{ gap: 6 }}>
          {LICENCE_KINDS.map((k) => (
            <Checkbox
              key={k.id}
              checked={kind === k.id}
              onPress={() => setKind(k.id)}
              label={
                <View>
                  <T variant="label">{t(k.label)}</T>
                  <T variant="caption" color={colors.textMuted}>
                    {t(k.hint)}
                  </T>
                </View>
              }
            />
          ))}
        </View>
        <Field label={t('رقم الترخيص')} value={number} onChangeText={setNumber} />
        <Field label={t('تاريخ الانتهاء')} value={expiry} onChangeText={setExpiry} placeholder="2027-12-31" />
        {licenceDoc ? <Image source={{ uri: licenceDoc }} style={{ width: 120, height: 84, borderRadius: radius.sm }} /> : null}
        <Button title={licenceDoc ? t('تغيير صورة الترخيص') : t('رفع صورة الترخيص')} kind="outline" icon="document-attach-outline" onPress={pickDoc} />
      </Card>

      <Card>
        <T variant="heading">{t('٥. صور النشاط')}</T>
        <T variant="label">{t('المقر أو مكان العمل')}</T>
        <T variant="caption" color={colors.textMuted}>
          {t('صورتان على الأقل: الواجهة أو المعرض أو الاستوديو أو المطبخ.')}
        </T>
        {thumbs(placePhotos)}
        <Button title={t('إضافة صور المقر ({0})', { 0: ar(placePhotos.length) })} kind="outline" icon="business-outline" onPress={() => pickMany(setPlacePhotos, 6)} />
        <T variant="label" style={{ marginTop: 8 }}>
          {t('صور من أعمالكم')}
        </T>
        <T variant="caption" color={colors.textMuted}>
          {t('من ٥ إلى {0} صورة. أنتم مسؤولون عن موافقة كل من يظهر فيها.', { 0: ar(MAX_PHOTOS) })}
        </T>
        {thumbs(workPhotos)}
        <Button title={t('إضافة صور الأعمال ({0} / {1})', { 0: ar(workPhotos.length), 1: ar(MAX_PHOTOS) })} kind="outline" icon="images" onPress={() => pickMany(setWorkPhotos, MAX_PHOTOS)} />
      </Card>

      <Card>
        <T variant="heading">{t('٦. التعريف بكم')}</T>
        <Field
          label={t('وصف قصير يظهر للعرسان في القائمة')}
          value={short}
          onChangeText={(x) => setShort(x.slice(0, SHORT_MAX))}
          multiline
          hint={t('{0} / {1} حرف', { 0: ar(short.length), 1: ar(SHORT_MAX) })}
          placeholder={t('مثال: تنسيق زهور للأفراح والملكات')}
        />
        <Checkbox
          checked={womenRun}
          onPress={() => setWomenRun((x) => !x)}
          label={t('نشاط نسائي: الإدارة والطاقم الذي يحضر المناسبة من النساء فقط')}
        />
      </Card>

      <Card style={{ backgroundColor: colors.royalSoft, borderColor: '#C9D4EC' }}>
        <T variant="heading" color={colors.royal}>
          {t('٧. إرشادات myzaffah')}
        </T>
        {GUIDELINES.map((g, i) => (
          <Checkbox key={g} checked={rules[i]} onPress={() => setRules((r) => r.map((x, j) => (j === i ? !x : x)))} label={t(g)} />
        ))}
        <T variant="caption" color={colors.body} style={{ lineHeight: 21 }}>
          {t('مخالفة الإرشادات قد تؤدي إلى إيقاف الصفحة أو حذف الحساب وكل صوره وتقييماته.')}
        </T>
        <Checkbox checked={agree} onPress={() => setAgree((x) => !x)} label={t('قرأت اتفاقية مقدمي الخدمات وأوافق عليها')} />
        <Button title={t('قراءة الاتفاقية')} kind="ghost" small onPress={() => router.push('/legal/vendor-agreement')} />
      </Card>

      <View style={{ gap: space.sm }}>
        <Button title={t('إرسال الطلب للمراجعة')} icon="send" kind="gold" disabled={missing.length > 0} onPress={submit} />
        {missing.length ? (
          <T variant="caption" color={colors.textMuted} center>
            {t('ما زال ناقصًا: {0}', { 0: missing.join(getLang() === 'ar' ? '، ' : ', ') })}
          </T>
        ) : null}
      </View>
    </AuthShell>
  );
}
