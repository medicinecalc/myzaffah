import { column, useWide } from '../lib/layout';
import { router } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ReviewItem } from '../components/ReviewItem';
import { Button, Card, Empty, Header, T } from '../components/ui';
import { EliteCard } from '../components/EliteBadge';
import { t } from '../lib/i18n';
import { useStore } from '../state/AppStore';
import { colors } from '../theme';

/** Ratings the couple wrote, with a link to edit each one. */
export default function MyReviews() {
  const wide = useWide();
  const { reviews, getVendor, eliteSince } = useStore();
  const mine = reviews.filter((r) => r.id.startsWith('u-'));
  return (
    <SafeAreaView style={[{ flex: 1, backgroundColor: colors.bg }, wide && column]} edges={['top']}>
      <Header title={t('تقييماتي')} onBack={() => (router.canGoBack() ? router.back() : router.replace('/vendors'))} />
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        <Card>
          <EliteCard since={eliteSince} reviews={mine.length} />
        </Card>
        {mine.length === 0 ? <Empty icon="star-outline" title={t('لم تكتبوا أي تقييم بعد')} body={t('بعد التعامل مع مقدم خدمة، قيّموه من صفحته ليستفيد غيركم.')} /> : null}
        {mine.map((r) => (
          <ReviewItem
            key={r.id}
            review={r}
            footer={
              <>
                <T variant="caption" color={colors.textMuted}>
                  {getVendor(r.vendorId)?.name}
                </T>
                <Button title={t('تعديل تقييمي')} kind="outline" small onPress={() => router.push(`/review/${r.vendorId}`)} />
              </>
            }
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
