import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { AuthShell } from '../../components/AuthShell';
import { Button, Card, Checkbox, Chip, Empty, Field, Header, Row, Screen, T } from '../../components/ui';
import { CATEGORIES } from '../../data/categories';
import { REGIONS, citiesIn } from '../../data/regions';
import { ar } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

const SHORT_MAX = 150;

/** Vendor application: reviewed by an admin before the vendor's page goes live. */
export default function VendorApply() {
  const { application, submitApplication, signInVendor } = useStore();
  const [business, setBusiness] = useState('');
  const [cats, setCats] = useState<string[]>([]);
  const [region, setRegion] = useState(REGIONS[0].id);
  const [cityId, setCityId] = useState(citiesIn(REGIONS[0].id)[0].id);
  const [cr, setCr] = useState('');
  const [short, setShort] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [agree, setAgree] = useState(false);
  const [photoRule, setPhotoRule] = useState(false);

  if (application === 'submitted') {
    return (
      <Screen>
        <Header title="" onBack={() => router.back()} />
        <Empty icon="hourglass" title="استلمنا طلبكم" body="يراجع فريقنا السجل التجاري وصور الأعمال، وتصلكم رسالة عند تفعيل صفحتكم." />
        <Button
          title="تجربة لوحة التحكم (نسخة تجريبية)"
          kind="outline"
          onPress={() => {
            signInVendor('flor-1', 'demo');
            router.replace('/dashboard');
          }}
        />
      </Screen>
    );
  }

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.7 });
    if (!res.canceled) setPhotos((p) => [...p, ...res.assets.map((a) => a.uri)].slice(0, 12));
  };

  const valid = business.trim() && cats.length && cr.trim() && short.trim() && photos.length >= 3 && agree && photoRule;

  return (
    <AuthShell eyebrow="لمقدمي الخدمات" title="انضموا إلى myzaffah" body="يراجع فريقنا كل طلب قبل نشر الصفحة. أول ٢٠ حجزًا عبر التطبيق مجانًا.">
      <Field label="اسم النشاط التجاري" value={business} onChangeText={setBusiness} placeholder="مثال: زهور الياسمين" />

      <Card>
        <T variant="heading">نوع الخدمة</T>
        <T variant="caption" color={colors.textMuted}>
          اختاروا قسمًا أو أكثر
        </T>
        <Row style={{ flexWrap: 'wrap' }}>
          {CATEGORIES.map((c) => (
            <Chip key={c.id} label={c.name} selected={cats.includes(c.id)} onPress={() => setCats((x) => (x.includes(c.id) ? x.filter((y) => y !== c.id) : [...x, c.id]))} />
          ))}
        </Row>
      </Card>

      <Card>
        <T variant="heading">الموقع</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {REGIONS.map((r) => (
            <Chip
              key={r.id}
              label={r.name}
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
            <Chip key={c.id} label={c.name} icon="location" selected={cityId === c.id} onPress={() => setCityId(c.id)} />
          ))}
        </Row>
        <T variant="caption" color={colors.textMuted}>
          بعد الموافقة تحددون موقعكم على الخريطة والمسافة التي تخدمونها بالكيلومتر.
        </T>
      </Card>

      <Field label="رقم السجل التجاري أو وثيقة العمل الحر" value={cr} onChangeText={setCr} keyboardType="number-pad" />
      <Field
        label="وصف قصير يظهر للعرسان في القائمة"
        value={short}
        onChangeText={(t) => setShort(t.slice(0, SHORT_MAX))}
        multiline
        hint={`${ar(short.length)} / ${ar(SHORT_MAX)} حرف`}
        placeholder="مثال: تنسيق زهور للأفراح والملكات"
      />

      <Card>
        <T variant="heading">صور من أعمالكم السابقة</T>
        <T variant="caption" color={colors.textMuted}>
          ثلاث صور على الأقل. يفضّل صور القاعات والكوشة والزهور والكيك بدون أشخاص.
        </T>
        <Row style={{ flexWrap: 'wrap' }}>
          {photos.map((u) => (
            <Image key={u} source={{ uri: u }} style={{ width: 72, height: 72, borderRadius: radius.sm }} />
          ))}
        </Row>
        <Button title={`إضافة صور (${ar(photos.length)})`} kind="outline" icon="images" onPress={pick} />
      </Card>

      <Card style={{ backgroundColor: colors.roseSoft, borderColor: '#EBCFD5' }}>
        <T variant="heading" color={colors.rose}>اتفاقية مقدمي الخدمات</T>
        <T variant="caption">
          • يُمنع التواصل مع العرسان الذين تعرّفتم عليهم عبر التطبيق لإتمام الاتفاق خارجه. المخالفة تؤدي إلى حذف الحساب وكل الصور والتقييمات، ومنع التسجيل مرة أخرى.
        </T>
        <T variant="caption">• يُمنع نشر صور أو فيديوهات لأشخاص، خاصة النساء، دون موافقتهم. المخالفة قد تؤدي إلى الحظر.</T>
        <T variant="caption">• أول ٢٠ حجزًا عبر التطبيق مجانًا، وبعدها يبدأ الاشتراك الشهري.</T>
        <Checkbox checked={agree} onPress={() => setAgree((x) => !x)} label="قرأت الاتفاقية وأوافق عليها" />
        <Checkbox checked={photoRule} onPress={() => setPhotoRule((x) => !x)} label="ألتزم بعدم نشر صور أشخاص دون موافقتهم" />
      </Card>

      <View style={{ gap: space.sm }}>
        <Button title="إرسال الطلب" icon="send" kind="gold" disabled={!valid} onPress={submitApplication} />
        {!valid ? (
          <T variant="caption" color={colors.textMuted} center>
            أكملوا كل الحقول وأضيفوا ٣ صور ووافقوا على الاتفاقية
          </T>
        ) : null}
      </View>
    </AuthShell>
  );
}
