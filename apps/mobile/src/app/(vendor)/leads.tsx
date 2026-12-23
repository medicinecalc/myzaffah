import { t } from '../../lib/i18n';
import { useState } from 'react';
import { LeadCard } from '../../components/LeadCard';
import { Chip, Empty, PageTitle, Row, Screen } from '../../components/ui';
import type { LeadStatus } from '../../data/leads';
import { ar } from '../../lib/format';
import { useStore } from '../../state/AppStore';

const FILTERS: { id: 'all' | LeadStatus; label: string }[] = [
  { id: 'all', label: 'الكل' },
  { id: 'new', label: 'جديد' },
  { id: 'replied', label: 'تم الرد' },
  { id: 'offered', label: 'أُرسل عرض حجز' },
  { id: 'booked', label: 'تم الحجز' },
];

/** Every couple who requested a quote or wrote to the vendor, newest first. */
export default function Leads() {
  const { session, vendorThreads } = useStore();
  const [filter, setFilter] = useState<'all' | LeadStatus>('all');
  if (session?.kind !== 'vendor') return null;
  const all = vendorThreads(session.vendorId);
  const shown = filter === 'all' ? all : all.filter((x) => x.status === filter);
  return (
    <Screen>
      <PageTitle title={t('طلبات العرسان')} subtitle={t('ردّوا وأرسلوا عروض الحجز من المحادثة. كل التواصل يبقى داخل التطبيق.')} />
      <Row gap={6} style={{ flexWrap: 'wrap' }}>
        {FILTERS.map((f) => {
          const n = f.id === 'all' ? all.length : all.filter((x) => x.status === f.id).length;
          return <Chip key={f.id} label={`${t(f.label)} (${ar(n)})`} selected={filter === f.id} onPress={() => setFilter(f.id)} />;
        })}
      </Row>
      {shown.length === 0 ? (
        <Empty icon="chatbubbles-outline" title={t('لا توجد طلبات هنا بعد')} body={t('عندما يطلب العرسان عرض سعر من صفحتكم أو يراسلونكم، تظهر طلباتهم هنا.')} />
      ) : (
        shown.map((x) => <LeadCard key={x.key} vendorId={session.vendorId} info={x.info} last={x.last} status={x.status} />)
      )}
    </Screen>
  );
}
