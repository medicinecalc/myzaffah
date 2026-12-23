import { t } from '../../lib/i18n';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Image, View } from 'react-native';
import { AuthShell } from '../../components/AuthShell';
import { Button, Card, Field, Row, T, Tag } from '../../components/ui';
import { categoryById } from '../../data/categories';
import { cityById } from '../../data/regions';
import { bookingDate } from '../../components/BookingCard';
import { shrinkAll } from '../../lib/shrink';
import { useStore } from '../../state/AppStore';
import { colors, radius } from '../../theme';

const STEPS = [
  { id: 'sent', label: 'استلمنا الطلب' },
  { id: 'review', label: 'يراجع فريقنا الترخيص والصور' },
  { id: 'live', label: 'صفحتكم ظاهرة للعرسان' },
];

/** Where a vendor's application stands, for the person who sent it from this device or signed in with its phone or email. */
export default function VendorStatus() {
  const store = useStore();
  const app = store.applications.find((a) => a.id === store.myApplicationId);
  const [reply, setReply] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  if (!app) return <Redirect href="/auth/vendor-login" />;

  const step = app.status === 'approved' ? 2 : 1;
  const tag =
    app.status === 'approved'
      ? { label: t('مقبول'), tone: 'green' as const }
      : app.status === 'rejected'
        ? { label: t('مرفوض'), tone: 'crimson' as const }
        : app.status === 'more_info'
          ? { label: t('نحتاج معلومات إضافية'), tone: 'gold' as const }
          : { label: t('قيد المراجعة'), tone: 'grey' as const };

  const addPhotos = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: true, quality: 0.7 });
    if (!res.canceled) {
      const small = await shrinkAll(res.assets.map((a) => a.uri));
      setPhotos((p) => [...p, ...small].slice(0, 12));
    }
  };

  const openDashboard = () => {
    if (!app.vendorId) return;
    store.signInVendor(app.vendorId, app.email || app.phone);
    router.replace('/dashboard');
  };

  return (
    <AuthShell eyebrow={t('طلب الانضمام')} title={app.business} body={t('{0} في {1} · أُرسل في {2}', { 0: t(categoryById(app.categories[0])?.name ?? ''), 1: t(cityById(app.cityId)?.name ?? ''), 2: bookingDate(app.submittedAt) })}>
      <Card style={{ gap: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T variant="heading">{t('حالة الطلب')}</T>
          <Tag label={tag.label} tone={tag.tone} />
        </Row>
        {app.status !== 'rejected'
          ? STEPS.map((s, i) => {
              const done = i < step || (i === 2 && app.status === 'approved');
              const now = i === step && app.status !== 'approved';
              return (
                <Row key={s.id} gap={10}>
                  <Ionicons name={done ? 'checkmark-circle' : now ? 'time' : 'ellipse-outline'} size={20} color={done ? colors.success : now ? colors.gold : colors.textMuted} />
                  <T style={{ flex: 1, fontSize: 14.5 }} color={done || now ? colors.text : colors.textMuted}>
                    {t(s.label)}
                  </T>
                </Row>
              );
            })
          : null}
        {app.note ? (
          <View style={{ backgroundColor: colors.goldSoft, borderRadius: radius.md, padding: 12, gap: 4 }}>
            <T variant="label">{t('ملاحظة فريق myzaffah')}</T>
            <T color={colors.body} style={{ fontSize: 14, lineHeight: 22 }}>
              {app.note}
            </T>
          </View>
        ) : null}
      </Card>

      {app.status === 'pending' ? (
        <Card style={{ gap: 8 }}>
          <T color={colors.body} style={{ fontSize: 14, lineHeight: 23 }}>
            {t('نراجع الطلبات خلال ٣ أيام عمل، ونرسل رسالة إلى جوالكم وبريدكم عند القرار. يمكنكم العودة إلى هذه الصفحة في أي وقت من «دخول مقدمي الخدمات» بالجوال أو البريد الذي قدمتم به.')}
          </T>
          {app.reply ? (
            <T variant="caption" color={colors.textMuted}>
              {t('أرسلتم ردكم، وعاد الطلب للمراجعة.')}
            </T>
          ) : null}
          <View style={{ backgroundColor: colors.surfaceAlt, borderRadius: radius.md, padding: 12, gap: 6, borderWidth: 1, borderColor: colors.border }}>
            <T variant="label">{t('في هذه النسخة التجريبية')}</T>
            <T variant="caption" color={colors.textMuted} style={{ lineHeight: 20 }}>
              {t('لا يوجد فريق مراجعة حقيقي بعد. لتجربة الخطوة التالية، ادخلوا لوحة الإدارة بالبريد owner@myzaffah.com وأي ٦ أرقام، واقبلوا طلبكم من «طلبات الانضمام».')}
            </T>
            <Button title={t('فتح لوحة الإدارة')} small kind="outline" icon="shield-checkmark-outline" onPress={() => router.push('/admin')} />
          </View>
        </Card>
      ) : null}

      {app.status === 'more_info' ? (
        <Card style={{ gap: 10 }}>
          <T variant="heading">{t('الرد على الفريق')}</T>
          <Field label={t('ردكم')} value={reply} onChangeText={setReply} multiline placeholder={t('مثال: أرفقنا صورة الترخيص المجدد')} />
          <Button title={t('إضافة صور')} kind="dashed" small icon="images-outline" onPress={addPhotos} />
          {photos.length ? (
            <Row style={{ flexWrap: 'wrap' }}>
              {photos.map((u) => (
                <Image key={u.slice(-40)} source={{ uri: u }} style={{ width: 56, height: 56, borderRadius: radius.sm }} />
              ))}
            </Row>
          ) : null}
          <Button
            title={sent ? t('تم الإرسال') : t('إرسال الرد')}
            icon="send"
            disabled={!reply.trim() || sent}
            onPress={() => {
              store.answerApplication(app.id, reply.trim(), photos);
              setSent(true);
            }}
          />
        </Card>
      ) : null}

      {app.status === 'approved' ? (
        <Card style={{ gap: 10 }}>
          <T variant="heading">{t('مبروك! تم قبول طلبكم')}</T>
          <T color={colors.body} style={{ fontSize: 14, lineHeight: 23 }}>
            {t('صفحتكم ظاهرة للعرسان الآن. أكملوا الباقات والأسعار وسياسة الإلغاء من لوحة التحكم. تبدأ الأيام المجانية الـ١٨٠ من اليوم.')}
          </T>
          <Button title={t('دخول لوحة التحكم')} icon="grid-outline" kind="gold" onPress={openDashboard} />
        </Card>
      ) : null}

      {app.status === 'rejected' ? (
        <Card style={{ gap: 10 }}>
          <T color={colors.body} style={{ fontSize: 14, lineHeight: 23 }}>
            {t('يمكنكم تقديم طلب جديد بعد معالجة الملاحظة أعلاه.')}
          </T>
          <Button
            title={t('تقديم طلب جديد')}
            kind="outline"
            icon="refresh"
            onPress={() => {
              store.forgetMyApplication();
              router.replace('/auth/vendor-apply');
            }}
          />
        </Card>
      ) : null}

      <Button title={t('الصفحة الرئيسية')} kind="ghost" onPress={() => router.replace('/')} />
    </AuthShell>
  );
}
