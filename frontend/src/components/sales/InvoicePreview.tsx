'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import type { SalesOrder } from '../../../../shared/types/api';
import { formatCurrency } from '@/lib/utils';
import { useAppStore } from '@/store/useStore';

interface InvoicePreviewProps {
  order: SalesOrder;
}

export function InvoicePreview({ order }: InvoicePreviewProps) {
  const t = useTranslations('sales.invoice');
  const { currency } = useAppStore();

  return (
    <Card className="print:shadow-none print:border-0">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">{t('title')}</CardTitle>
        <p className="text-sm text-muted-foreground">
          {order.orderNumber}
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Company & Customer Info */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h4 className="font-semibold text-sm mb-2">{t('seller')}</h4>
            <p className="text-sm">BazaarFlow Trading LLC</p>
            <p className="text-sm text-muted-foreground">VAT: 123456789000001</p>
          </div>
          <div className="text-end">
            <h4 className="font-semibold text-sm mb-2">{t('buyer')}</h4>
            <p className="text-sm">{order.customer.name}</p>
            {order.customer.vatNumber && (
              <p className="text-sm text-muted-foreground">
                VAT: {order.customer.vatNumber}
              </p>
            )}
          </div>
        </div>

        <Separator />

        {/* Items Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b">
                <th className="text-start p-2 font-medium">{t('item')}</th>
                <th className="text-center p-2 font-medium">{t('qty')}</th>
                <th className="text-end p-2 font-medium">{t('unitPrice')}</th>
                <th className="text-end p-2 font-medium">{t('discount')}</th>
                <th className="text-end p-2 font-medium">{t('vat')}</th>
                <th className="text-end p-2 font-medium">{t('total')}</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="p-2">{item.product.name}</td>
                  <td className="p-2 text-center">{item.quantity}</td>
                  <td className="p-2 text-end">
                    {formatCurrency(item.unitPrice.amount, item.unitPrice.currency as 'CNY' | 'AED')}
                  </td>
                  <td className="p-2 text-end">
                    {item.discountPercent ? `${item.discountPercent}%` : '-'}
                  </td>
                  <td className="p-2 text-end">
                    {formatCurrency(item.vatAmount.amount, item.vatAmount.currency as 'CNY' | 'AED')}
                  </td>
                  <td className="p-2 text-end font-medium">
                    {formatCurrency(item.total.amount, item.total.currency as 'CNY' | 'AED')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <Separator />

        {/* Totals */}
        <div className="flex justify-end">
          <div className="w-64 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('subtotal')}</span>
              <span>{formatCurrency(order.subtotal.amount, order.subtotal.currency as 'CNY' | 'AED')}</span>
            </div>
            {order.discountAmount.amount > 0 && (
              <div className="flex justify-between text-destructive">
                <span>{t('discount')}</span>
                <span>-{formatCurrency(order.discountAmount.amount, order.discountAmount.currency as 'CNY' | 'AED')}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('vatAmount')}</span>
              <span>{formatCurrency(order.vatAmount.amount, order.vatAmount.currency as 'CNY' | 'AED')}</span>
            </div>
            <Separator />
            <div className="flex justify-between font-bold text-base">
              <span>{t('grandTotal')}</span>
              <span>{formatCurrency(order.total.amount, order.total.currency as 'CNY' | 'AED')}</span>
            </div>
            {order.secondaryTotal && (
              <div className="flex justify-between text-muted-foreground">
                <span>{t('secondaryTotal')}</span>
                <span>{formatCurrency(order.secondaryTotal.amount, order.secondaryTotal.currency as 'CNY' | 'AED')}</span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
