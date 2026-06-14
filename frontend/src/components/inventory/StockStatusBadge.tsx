'use client';

import { useLocale } from 'next-intl';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { StockStatus } from '@/hooks/useInventory';

const statusConfig: Record<StockStatus, { labelKey: string; variant: 'success' | 'warning' | 'destructive' | 'purple' }> = {
  normal: { labelKey: 'inventory.status.normal', variant: 'success' },
  low: { labelKey: 'inventory.status.low', variant: 'warning' },
  out_of_stock: { labelKey: 'inventory.status.out_of_stock', variant: 'destructive' },
  overstock: { labelKey: 'inventory.status.overstock', variant: 'purple' },
};

interface StockStatusBadgeProps {
  status: StockStatus;
  className?: string;
}

export function StockStatusBadge({ status, className }: StockStatusBadgeProps) {
  const t = useTranslations();
  const config = statusConfig[status];

  return (
    <Badge variant={config.variant} className={className}>
      {t(config.labelKey)}
    </Badge>
  );
}
