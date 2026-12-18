import { t } from '../../lib/i18n';
import { LeadCard } from '../../components/LeadCard';
import { PageTitle, Screen } from '../../components/ui';
import { SAMPLE_LEADS } from '../../data/leads';
import { useStore } from '../../state/AppStore';

export default function Leads() {
  const { quotedLeads, quoteLead } = useStore();
  const leads = SAMPLE_LEADS.map((l) => (quotedLeads.includes(l.id) ? { ...l, status: 'quoted' as const } : l));
  return (
    <Screen>
      <PageTitle title={t('طلبات العرسان')} subtitle={t('ردّوا وأرسلوا عروض الأسعار من هنا. المحادثات تبقى داخل التطبيق.')} />
      {leads.map((l) => (
        <LeadCard key={l.id} lead={l} onQuote={() => quoteLead(l.id)} />
      ))}
    </Screen>
  );
}
