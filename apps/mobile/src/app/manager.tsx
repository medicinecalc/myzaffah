import { column, useWide } from '../lib/layout';
import { router } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native';
import { VendorCard } from '../components/VendorCard';
import { Empty, Header, T } from '../components/ui';
import { cityById, regionById } from '../data/regions';
import { t } from '../lib/i18n';
import { useStore } from '../state/AppStore';
import { colors } from '../theme';

/** Vendor manager: vendors the couple asked for a quote, then the ones they saved. */
export default function Manager() {
  const wide = useWide();
  const { favorites, quoteRequests, getVendor } = useStore();
  const contacted = quoteRequests.map(getVendor).filter((v) => v !== undefined);
  const saved = favorites.filter((id) => !quoteRequests.includes(id)).map(getVendor).filter((v) => v !== undefined);
  const cur = (cityId: string) => regionById(cityById(cityId)!.region).currency;

  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top']}>
      <Header title={t('مدير مقدمي الخدمات')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/vendors'))} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
        {contacted.length === 0 && saved.length === 0 ? (
          <Empty icon="heart-outline" title={t('لا يوجد شيء هنا بعد')} body={t('احفظوا مقدمي الخدمات بالقلب أو اطلبوا عرض سعر وسيظهرون هنا.')} />
        ) : null}
        {contacted.length ? (
          <View style={{ gap: 12 }}>
            <T variant="heading">{t('طلبتم منهم عرض سعر')}</T>
            {contacted.map((v) => (
              <VendorCard key={v.id} vendor={v} currency={cur(v.cityId)} />
            ))}
          </View>
        ) : null}
        {saved.length ? (
          <View style={{ gap: 12 }}>
            <T variant="heading">{t('المحفوظون')}</T>
            {saved.map((v) => (
              <VendorCard key={v.id} vendor={v} currency={cur(v.cityId)} />
            ))}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}
