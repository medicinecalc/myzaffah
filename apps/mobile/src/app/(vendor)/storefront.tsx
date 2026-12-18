import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Checkbox, Chip, Field, PageTitle, Photo, Row, Screen, T, Tag } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { ar } from '../../lib/format';
import { useStore } from '../../state/AppStore';
import { colors, radius, space } from '../../theme';

const SHORT_MAX = 150;

/** The vendor edits their listing text and uploads photos and videos. */
export default function Storefront() {
  const { session, getVendor, vendorEdits, updateVendorShort, addVendorUpload } = useStore();
  const vendor = session?.kind === 'vendor' ? getVendor(session.vendorId) : undefined;
  const [short, setShort] = useState(vendor?.short ?? '');
  const [saved, setSaved] = useState(false);
  const [showsPeople, setShowsPeople] = useState<boolean | null>(null);
  const [consent, setConsent] = useState(false);
  if (!vendor) return null;
  const cat = categoryById(vendor.categoryId);
  const uploads = vendorEdits[vendor.id]?.uploads ?? [];
  const canUpload = showsPeople === false || (showsPeople === true && consent);

  const upload = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images', 'videos'], quality: 0.8 });
    const a = res.canceled ? undefined : res.assets[0];
    if (!a) return;
    addVendorUpload(vendor.id, { uri: a.uri, kind: a.type === 'video' ? 'video' : 'photo', showsPeople: !!showsPeople, consent });
    setShowsPeople(null);
    setConsent(false);
  };

  return (
    <Screen>
      <PageTitle title="صفحتي" subtitle="ما يراه العرسان عنكم في القائمة وفي صفحتكم" />

      <Card>
        <T variant="heading">الوصف القصير</T>
        <T variant="caption" color={colors.textMuted}>
          يظهر تحت اسمكم في قائمة {cat?.name}.
        </T>
        <Field
          label=""
          value={short}
          onChangeText={(t) => {
            setShort(t.slice(0, SHORT_MAX));
            setSaved(false);
          }}
          multiline
          hint={`${ar(short.length)} / ${ar(SHORT_MAX)} حرف`}
        />
        <Button
          title={saved ? 'تم الحفظ' : 'حفظ'}
          icon={saved ? 'checkmark' : 'save'}
          disabled={!short.trim() || saved}
          onPress={() => {
            updateVendorShort(vendor.id, short.trim());
            setSaved(true);
          }}
        />
      </Card>

      <Card>
        <T variant="heading">إضافة صورة أو فيديو</T>
        <T variant="label">هل يظهر في الصورة أو الفيديو أي شخص؟</T>
        <Row>
          <Chip label="لا، بدون أشخاص" selected={showsPeople === false} onPress={() => setShowsPeople(false)} />
          <Chip label="نعم، يظهر أشخاص" selected={showsPeople === true} onPress={() => setShowsPeople(true)} />
        </Row>
        {showsPeople ? (
          <View style={{ backgroundColor: colors.roseSoft, padding: space.md, borderRadius: radius.md, gap: space.sm }}>
            <T variant="caption">
              يُمنع نشر صور أشخاص، خاصة النساء، دون موافقتهم. المخالفة قد تؤدي إلى حظر الحساب.
            </T>
            <Checkbox checked={consent} onPress={() => setConsent((c) => !c)} label="لدي موافقة كل من يظهر في هذه الصورة على نشرها" />
          </View>
        ) : null}
        <Button title="اختيار من الجهاز" icon="cloud-upload-outline" kind="dashed" disabled={!canUpload} onPress={upload} />
        <T variant="caption" color={colors.textMuted}>
          يراجع فريقنا كل صورة قبل ظهورها للعرسان.
        </T>
      </Card>

      {uploads.length ? (
        <Card>
          <T variant="heading">بانتظار المراجعة</T>
          <Row style={{ flexWrap: 'wrap' }}>
            {uploads.map((u) => (
              <View key={u.id} style={{ width: 90, gap: 4 }}>
                <Photo seed={u.seed} uri={u.kind === 'photo' ? u.uri : undefined} video={u.kind === 'video'} style={{ width: 90, height: 90 }} />
                <Tag label={u.status === 'pending' ? 'قيد المراجعة' : 'منشورة'} tone={u.status === 'pending' ? 'gold' : 'green'} />
              </View>
            ))}
          </Row>
        </Card>
      ) : null}

      <Card>
        <T variant="heading">المعرض الحالي ({ar(vendor.media.length)})</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {vendor.media.map((m) => (
            <Photo key={m.id} seed={m.seed} uri={m.uri} icon={cat?.icon} video={m.kind === 'video'} rounded={12} style={{ width: 96, height: 96 }} />
          ))}
        </Row>
      </Card>
    </Screen>
  );
}
