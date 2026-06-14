'use client';

import { useTranslations } from 'next-intl';
import type { SalesOrderStatus, PaymentStatus } from '../../../../shared/types/api';
import { Badge } from '@/components/ui/badge';

const statusVariantMap: Record<SalesOrderStatus, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info' | 'purple'> = {
  draft: 'secondary',
  pending: 'warning',
  confirmed: 'info',
  processing: 'info',
  shipped: 'purple',
  delivered: 'success',
  completed: 'success',
  cancelled: 'destructive',
  returned: 'outline',
};

interface SalesStatusBadgeProps {
  status: SalesOrderStatus;
}

export function SalesStatusBadge({ status }: SalesStatusBadgeProps) {
  const t = useTranslations('sales.status');

  const labelMap: Record<SalesOrderStatus, string> = {
    draft: t('draft'),
    pending: t('pending'),
    confirmed: t('confirmed'),
    processing: t('processing'),
    shipped: t('shipped'),
    delivered: t('delivered'),
    completed: t('completed'),
    cancelled: t('cancelled'),
    returned: t('returned'),
  };

  return (
    <Badge variant={statusVariantMap[status]}>
      {labelMap[status] || status}
    </Badge>
  );
}

// ============================================================================
// Payment Status Badge
// ============================================================================

const paymentStatusVariantMap: Record<PaymentStatus, 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning' | 'info'> = {
  pending: 'warning',
  partial: 'info',
  paid: 'success',
  overdue: 'destructive',
  refunded: 'secondary',
};

interface PaymentStatusBadgeProps {
  status: PaymentStatus;
}

export function PaymentStatusBadge({ status }: PaymentStatusBadgeProps) {
  const t = useTranslations('sales.paymentStatus');

  const labelMap: Record<PaymentStatus, string> = {
    pending: t('pending'),
    partial: t('partial'),
    paid: t('paid'),
    overdue: t('overdue'),
    refunded: t('refunded'),
  };

  return (
    <Badge variant={paymentStatusVariantMap[status]}>
      {labelMap[status] || status}
    </Badge>
  );
}
