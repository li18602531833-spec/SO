'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  ArrowLeft,
  CheckCircle,
  Truck,
  FileText,
  CreditCard,
  Printer,
} from 'lucide-react';
import { SalesStatusBadge, PaymentStatusBadge, InvoicePreview } from '@/components/sales';
import { formatCurrency } from '@/lib/utils';
import type { SalesOrder, SalesOrderItem } from '../../../../../../../shared/types/api';

// ============================================================================
// Mock Data
// ============================================================================

const mockOrder: SalesOrder = {
  id: 'so_001',
  orderNumber: 'SO-2024-0001',
  customer: {
    id: 'cust_001', customerNumber: 'CUST-001', type: 'company',
    name: 'Dubai Electronics', nameAr: 'إلكترونيات دبي',
    email: 'sales@dubai-electronics.com', phone: '+97142345678',
    vatNumber: '123456789000002',
    creditLimit: { amount: 100000, currency: 'AED' },
    currentBalance: { amount: 25000, currency: 'AED' },
    paymentTerms: 30, priceLevel: 'wholesale',
    address: { street: '123 Business Bay', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' },
    isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  },
  status: 'confirmed',
  items: [
    {
      id: 'soi_001',
      product: { id: 'prd_123', sku: 'LAPTOP-001', name: 'MacBook Pro 14', nameAr: 'ماك بوك برو 14', category: { id: 'cat_1', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true }, images: [], unit: 'piece', costPrice: { amount: 8000, currency: 'AED' }, sellingPrice: { amount: 10999, currency: 'AED' }, minStockLevel: 5, attributes: [], isActive: true, trackInventory: true, taxCode: 'VAT-STD', createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      quantity: 2,
      unitPrice: { amount: 10999, currency: 'AED' },
      discountPercent: 5,
      discountAmount: { amount: 1099.9, currency: 'AED' },
      subtotal: { amount: 19898.1, currency: 'AED' },
      vatAmount: { amount: 994.905, currency: 'AED' },
      vatRate: 5,
      total: { amount: 20893.005, currency: 'AED' },
    },
  ],
  subtotal: { amount: 19898.1, currency: 'AED' },
  discountAmount: { amount: 1099.9, currency: 'AED' },
  discountPercent: 5,
  vatAmount: { amount: 994.905, currency: 'AED' },
  vatRate: 5,
  total: { amount: 20893.005, currency: 'AED' },
  secondarySubtotal: { amount: 37012.87, currency: 'CNY' },
  secondaryVatAmount: { amount: 1850.64, currency: 'CNY' },
  secondaryTotal: { amount: 38863.51, currency: 'CNY' },
  exchangeRate: 1.86,
  baseCurrency: 'AED',
  secondaryCurrency: 'CNY',
  paymentMethod: 'bank_transfer',
  paymentStatus: 'pending',
  paidAmount: { amount: 0, currency: 'AED' },
  dueAmount: { amount: 20893.005, currency: 'AED' },
  deliveryAddress: {
    street: '456 Sheikh Zayed Road', city: 'Dubai', cityAr: 'دبي',
    state: 'Dubai', country: 'UAE', countryCode: 'AE',
  },
  warehouse: {
    id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي',
    type: 'main', address: { street: 'Industrial Area', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' },
    isDefault: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  },
  notes: 'Delivery before 5 PM',
  createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_001', permissions: [], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', isActive: true },
  createdAt: '2024-01-15T14:00:00Z',
  updatedAt: '2024-01-15T14:00:00Z',
};

// ============================================================================
// Page Component
// ============================================================================

export default function SalesOrderDetailPage({ params }: { params: { id: string } }) {
  const t = useTranslations('sales');
  const tc = useTranslations('common');
  const router = useRouter();

  const [order] = useState<SalesOrder>(mockOrder);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const handleAction = async (action: string) => {
    setActionLoading(action);
    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      console.log(`Action ${action} performed on order ${params.id}`);
    } finally {
      setActionLoading(null);
    }
  };

  // Determine available actions based on status
  const canConfirm = order.status === 'draft' || order.status === 'pending';
  const canShip = order.status === 'confirmed' || order.status === 'processing';
  const canInvoice = order.status === 'confirmed' || order.status === 'delivered' || order.status === 'completed';
  const canRecordPayment = order.paymentStatus !== 'paid' && order.status !== 'cancelled';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.push('../sales')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">{order.orderNumber}</h1>
              <SalesStatusBadge status={order.status} />
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <p className="text-muted-foreground mt-1">
              {t('detail.createdBy', { name: `${order.createdBy.firstName} ${order.createdBy.lastName}` })}
              {' · '}
              {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {canConfirm && (
            <Button
              onClick={() => handleAction('confirm')}
              disabled={actionLoading !== null}
            >
              <CheckCircle className="h-4 w-4 me-2" />
              {t('actions.confirm')}
            </Button>
          )}
          {canShip && (
            <Button
              onClick={() => handleAction('ship')}
              disabled={actionLoading !== null}
              variant="outline"
            >
              <Truck className="h-4 w-4 me-2" />
              {t('actions.ship')}
            </Button>
          )}
          {canInvoice && (
            <Button
              onClick={() => handleAction('invoice')}
              disabled={actionLoading !== null}
              variant="outline"
            >
              <FileText className="h-4 w-4 me-2" />
              {t('actions.generateInvoice')}
            </Button>
          )}
          {canRecordPayment && (
            <Button
              onClick={() => handleAction('payment')}
              disabled={actionLoading !== null}
              variant="secondary"
            >
              <CreditCard className="h-4 w-4 me-2" />
              {t('actions.recordPayment')}
            </Button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">{t('detail.tabs.details')}</TabsTrigger>
          <TabsTrigger value="items">{t('detail.tabs.items')}</TabsTrigger>
          <TabsTrigger value="vat">{t('detail.tabs.vat')}</TabsTrigger>
          <TabsTrigger value="invoice">{t('detail.tabs.invoice')}</TabsTrigger>
        </TabsList>

        {/* Details Tab */}
        <TabsContent value="details" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Customer Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{t('detail.customerInfo')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('detail.customerName')}</span>
                  <span className="font-medium">{order.customer.name}</span>
                </div>
                {order.customer.email && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('detail.email')}</span>
                    <span>{order.customer.email}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('detail.phone')}</span>
                  <span>{order.customer.phone}</span>
                </div>
                {order.customer.vatNumber && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('detail.vatNumber')}</span>
                    <span>{order.customer.vatNumber}</span>
                  </div>
                )}
                {order.customer.creditLimit && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('detail.creditLimit')}</span>
                    <span>{formatCurrency(order.customer.creditLimit.amount, order.customer.creditLimit.currency as 'CNY' | 'AED')}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Info */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-base">{t('detail.orderInfo')}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('detail.warehouse')}</span>
                  <span className="font-medium">{order.warehouse.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('detail.baseCurrency')}</span>
                  <span>{order.baseCurrency}</span>
                </div>
                {order.secondaryCurrency && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('detail.secondaryCurrency')}</span>
                    <span>{order.secondaryCurrency}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('detail.exchangeRate')}</span>
                  <span>{order.exchangeRate}</span>
                </div>
                {order.paymentMethod && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('detail.paymentMethod')}</span>
                    <span>{order.paymentMethod.replace('_', ' ')}</span>
                  </div>
                )}
                {order.deliveryAddress && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('detail.deliveryAddress')}</span>
                    <span>{order.deliveryAddress.street}, {order.deliveryAddress.city}</span>
                  </div>
                )}
                {order.notes && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{tc('search')}</span>
                    <span>{order.notes}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Payment Summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{t('detail.paymentSummary')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4 text-sm">
                <div>
                  <p className="text-muted-foreground">{t('detail.totalAmount')}</p>
                  <p className="text-xl font-bold">{formatCurrency(order.total.amount, order.total.currency as 'CNY' | 'AED')}</p>
                  {order.secondaryTotal && (
                    <p className="text-xs text-muted-foreground">
                      ≈ {formatCurrency(order.secondaryTotal.amount, order.secondaryTotal.currency as 'CNY' | 'AED')}
                    </p>
                  )}
                </div>
                <div>
                  <p className="text-muted-foreground">{t('detail.paidAmount')}</p>
                  <p className="text-xl font-bold text-green-600">{formatCurrency(order.paidAmount.amount, order.paidAmount.currency as 'CNY' | 'AED')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t('detail.dueAmount')}</p>
                  <p className="text-xl font-bold text-destructive">{formatCurrency(order.dueAmount.amount, order.dueAmount.currency as 'CNY' | 'AED')}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">{t('detail.vatAmount')}</p>
                  <p className="text-xl font-bold">{formatCurrency(order.vatAmount.amount, order.vatAmount.currency as 'CNY' | 'AED')}</p>
                  <p className="text-xs text-muted-foreground">({order.vatRate}%)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Items Tab */}
        <TabsContent value="items">
          <Card>
            <CardContent className="pt-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-start p-2 font-medium">{t('table.orderNumber')}</th>
                      <th className="text-start p-2 font-medium">{t('detail.itemSku')}</th>
                      <th className="text-center p-2 font-medium">{t('form.qty')}</th>
                      <th className="text-end p-2 font-medium">{t('form.unitPrice')}</th>
                      <th className="text-center p-2 font-medium">{t('form.discountPct')}</th>
                      <th className="text-end p-2 font-medium">{t('form.subtotal')}</th>
                      <th className="text-end p-2 font-medium">{t('form.vatAmt')}</th>
                      <th className="text-end p-2 font-medium">{t('form.lineTotal')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-2">
                          <p className="font-medium">{item.product.name}</p>
                          {item.product.nameAr && (
                            <p className="text-xs text-muted-foreground">{item.product.nameAr}</p>
                          )}
                        </td>
                        <td className="p-2 text-muted-foreground">{item.product.sku}</td>
                        <td className="p-2 text-center">{item.quantity}</td>
                        <td className="p-2 text-end">
                          {formatCurrency(item.unitPrice.amount, item.unitPrice.currency as 'CNY' | 'AED')}
                        </td>
                        <td className="p-2 text-center">
                          {item.discountPercent ? `${item.discountPercent}%` : '-'}
                        </td>
                        <td className="p-2 text-end">
                          {formatCurrency(item.subtotal.amount, item.subtotal.currency as 'CNY' | 'AED')}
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

              {/* Totals */}
              <Separator className="my-4" />
              <div className="flex justify-end">
                <div className="w-72 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('form.subtotal')}</span>
                    <span>{formatCurrency(order.subtotal.amount, order.subtotal.currency as 'CNY' | 'AED')}</span>
                  </div>
                  {order.discountAmount.amount > 0 && (
                    <div className="flex justify-between text-destructive">
                      <span>{t('form.orderDiscount')} ({order.discountPercent}%)</span>
                      <span>-{formatCurrency(order.discountAmount.amount, order.discountAmount.currency as 'CNY' | 'AED')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">{t('form.vatAmt')}</span>
                    <span>{formatCurrency(order.vatAmount.amount, order.vatAmount.currency as 'CNY' | 'AED')}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-base">
                    <span>{t('form.grandTotal')}</span>
                    <span>{formatCurrency(order.total.amount, order.total.currency as 'CNY' | 'AED')}</span>
                  </div>
                  {order.secondaryTotal && (
                    <div className="flex justify-between text-muted-foreground">
                      <span>{t('invoice.secondaryTotal')}</span>
                      <span>{formatCurrency(order.secondaryTotal.amount, order.secondaryTotal.currency as 'CNY' | 'AED')}</span>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* VAT Tab */}
        <TabsContent value="vat" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('detail.vatInfo')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3 text-sm">
                <div className="p-4 rounded-lg border">
                  <p className="text-muted-foreground">{t('detail.vatRegion')}</p>
                  <p className="text-lg font-bold mt-1">
                    {order.vatRate === 5 ? 'UAE (5%)' : order.vatRate === 15 ? 'Saudi Arabia (15%)' : `${order.vatRate}%`}
                  </p>
                </div>
                <div className="p-4 rounded-lg border">
                  <p className="text-muted-foreground">{t('detail.taxableAmount')}</p>
                  <p className="text-lg font-bold mt-1">
                    {formatCurrency(order.subtotal.amount - order.discountAmount.amount, order.subtotal.currency as 'CNY' | 'AED')}
                  </p>
                </div>
                <div className="p-4 rounded-lg border">
                  <p className="text-muted-foreground">{t('detail.vatCollected')}</p>
                  <p className="text-lg font-bold mt-1">
                    {formatCurrency(order.vatAmount.amount, order.vatAmount.currency as 'CNY' | 'AED')}
                  </p>
                </div>
              </div>

              {/* VAT Breakdown by item */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-start p-2 font-medium">{t('detail.itemName')}</th>
                      <th className="text-center p-2 font-medium">{t('detail.vatRate')}</th>
                      <th className="text-end p-2 font-medium">{t('detail.taxableAmount')}</th>
                      <th className="text-end p-2 font-medium">{t('detail.vatAmount')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-2">{item.product.name}</td>
                        <td className="p-2 text-center">{item.vatRate}%</td>
                        <td className="p-2 text-end">
                          {formatCurrency(item.subtotal.amount, item.subtotal.currency as 'CNY' | 'AED')}
                        </td>
                        <td className="p-2 text-end">
                          {formatCurrency(item.vatAmount.amount, item.vatAmount.currency as 'CNY' | 'AED')}
                        </td>
                      </tr>
                    ))}
                    <tr className="font-bold">
                      <td className="p-2">{t('detail.total')}</td>
                      <td className="p-2 text-center">{order.vatRate}%</td>
                      <td className="p-2 text-end">
                        {formatCurrency(order.subtotal.amount - order.discountAmount.amount, order.subtotal.currency as 'CNY' | 'AED')}
                      </td>
                      <td className="p-2 text-end">
                        {formatCurrency(order.vatAmount.amount, order.vatAmount.currency as 'CNY' | 'AED')}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Seller & Buyer VAT Info */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="p-4 rounded-lg border">
                  <h4 className="font-semibold text-sm mb-2">{t('invoice.seller')}</h4>
                  <p className="text-sm">BazaarFlow Trading LLC</p>
                  <p className="text-sm text-muted-foreground">VAT: 123456789000001</p>
                </div>
                <div className="p-4 rounded-lg border">
                  <h4 className="font-semibold text-sm mb-2">{t('invoice.buyer')}</h4>
                  <p className="text-sm">{order.customer.name}</p>
                  <p className="text-sm text-muted-foreground">
                    VAT: {order.customer.vatNumber || t('detail.noVatNumber')}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Invoice Preview Tab */}
        <TabsContent value="invoice">
          <div className="flex justify-end mb-4">
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4 me-2" />
              {t('actions.printInvoice')}
            </Button>
          </div>
          <InvoicePreview order={order} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
