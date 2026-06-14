/**
 * PurchaseStatusBadge Component
 * Displays purchase order status with appropriate styling
 */

'use client';

import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import type { PurchaseOrderStatus } from '../../../../shared/types/api';

interface PurchaseStatusBadgeProps {
  status: PurchaseOrderStatus;
  className?: string;
}

const STATUS_VARIANT_MAP: Record<PurchaseOrderStatus, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'purple'> = {
  draft: 'secondary',
  pending_approval: 'warning',
  approved: 'info',
  sent: 'info',
  confirmed: 'info',
  partially_received: 'warning',
  received: 'success',
  cancelled: 'destructive',
};

export function PurchaseStatusBadge({ status, className }: PurchaseStatusBadgeProps) {
  const t = useTranslations('purchases.status');

  const variant = STATUS_VARIANT_MAP[status] || 'secondary';

  return (
    <Badge variant={variant} className={className}>
      {t(status)}
    </Badge>
  );
}
