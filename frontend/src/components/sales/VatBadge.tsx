'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';

type VatRegion = 'UAE' | 'SAUDI' | 'exempt' | 'zero';

interface VatBadgeProps {
  region: VatRegion;
  rate?: number;
}

export function VatBadge({ region, rate }: VatBadgeProps) {
  const t = useTranslations('sales.vat');

  const config: Record<VatRegion, { label: string; variant: 'default' | 'secondary' | 'outline' | 'info' | 'success' | 'warning' }> = {
    UAE: { label: `${t('uae')} ${rate ?? 5}%`, variant: 'info' },
    SAUDI: { label: `${t('saudi')} ${rate ?? 15}%`, variant: 'warning' },
    exempt: { label: t('exempt'), variant: 'secondary' },
    zero: { label: t('zero'), variant: 'outline' },
  };

  const { label, variant } = config[region];

  return <Badge variant={variant}>{label}</Badge>;
}
