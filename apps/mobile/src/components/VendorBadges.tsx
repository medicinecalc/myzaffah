import { t } from '../lib/i18n';
import { categoryById } from '../data/categories';
import type { Vendor } from '../data/vendors';
import { useStore } from '../state/AppStore';
import { Row, Tag } from './ui';

/** The labels under a vendor's name: category, women-run, checked licence and founding vendor. */
export function VendorBadges({ vendor, showCategory = true }: { vendor: Vendor; showCategory?: boolean }) {
  const { isFounding } = useStore();
  const cat = categoryById(vendor.categoryId);
  return (
    <Row gap={6} style={{ flexWrap: 'wrap' }}>
      {showCategory ? <Tag label={t(cat?.name ?? '')} icon={cat?.icon} /> : null}
      {vendor.womenOnlyStaff ? <Tag label={t('إدارة وطاقم نسائي')} icon="woman" tone="pink" /> : null}
      {vendor.licence.verified ? <Tag label={t('ترخيص موثّق')} icon="shield-checkmark-outline" tone="gold" /> : null}
      {isFounding(vendor.id) ? <Tag label={t('من المؤسسين')} icon="ribbon-outline" tone="royal" /> : null}
    </Row>
  );
}
