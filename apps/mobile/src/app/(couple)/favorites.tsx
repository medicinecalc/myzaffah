import { VendorCard } from '../../components/VendorCard';
import { Empty, PageTitle, Screen } from '../../components/ui';
import { regionById } from '../../data/regions';
import { ar } from '../../lib/format';
import { useStore } from '../../state/AppStore';

export default function Favorites() {
  const { favorites, getVendor, region } = useStore();
  const vendors = favorites.map(getVendor).filter((v) => v !== undefined);
  const currency = regionById(region).currency;
  return (
    <Screen>
      <PageTitle title="المفضلة" subtitle={vendors.length ? `${ar(vendors.length)} من مقدمي الخدمات حفظتموهم للمقارنة` : 'احفظوا من يعجبكم لتقارنوا بينهم لاحقًا'} />
      {vendors.length ? (
        vendors.map((v) => <VendorCard key={v.id} vendor={v} currency={currency} />)
      ) : (
        <Empty icon="heart-outline" title="لا يوجد شيء في المفضلة بعد" body="اضغطوا على القلب في أي بطاقة لحفظ مقدم الخدمة هنا." />
      )}
    </Screen>
  );
}
