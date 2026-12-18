import { View } from 'react-native';
import { VendorCard } from '../../components/VendorCard';
import { Empty, Screen, T } from '../../components/ui';
import { regionById } from '../../data/regions';
import { useStore } from '../../state/AppStore';
import { colors, space } from '../../theme';

export default function Favorites() {
  const { favorites, getVendor, region } = useStore();
  const vendors = favorites.map(getVendor).filter((v) => v !== undefined);
  const currency = regionById(region).currency;
  return (
    <Screen>
      <View style={{ gap: space.xs }}>
        <T variant="title">المفضلة</T>
        <T color={colors.textMuted}>مقدمو الخدمات الذين حفظتموهم للمقارنة.</T>
      </View>
      {vendors.length ? (
        vendors.map((v) => <VendorCard key={v.id} vendor={v} currency={currency} />)
      ) : (
        <Empty icon="heart-outline" title="لا يوجد شيء في المفضلة بعد" body="اضغطوا على القلب في أي بطاقة لحفظ مقدم الخدمة هنا." />
      )}
    </Screen>
  );
}
