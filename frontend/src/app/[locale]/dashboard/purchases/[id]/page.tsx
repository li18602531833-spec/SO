/**
 * Purchase Order Detail Page
 * Shows purchase order details, items, status timeline, and action buttons
 */

'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PurchaseStatusBadge } from '@/components/purchases/PurchaseStatusBadge';
import { DualCurrencyDisplay } from '@/components/purchases/DualCurrencyDisplay';
import { formatCurrency } from '@/lib/utils';
import {
  ArrowLeft,
  CheckCircle2,
  Package,
  CreditCard,
  XCircle,
  Clock,
  FileText,
  Truck,
  AlertTriangle,
} from 'lucide-react';
import type {
  PurchaseOrder,
  PurchaseOrderStatus,
  PurchaseOrderItem,
} from '../../../../../../../shared/types/api';

// Mock purchase order detail
const MOCK_PURCHASE_ORDER: PurchaseOrder = {
  id: 'po_001',
  orderNumber: 'PO-2024-0001',
  supplier: {
    id: 'sup_001',
    supplierNumber: 'SUP-001',
    name: 'Tech Distributors LLC',
    nameAr: 'موزعو التقنية',
    contactPerson: 'Ali Hassan',
    email: 'orders@techdist.ae',
    phone: '+97142345679',
    vatNumber: '123456789000004',
    currentBalance: { amount: -75000, currency: 'AED' },
    paymentTerms: 45,
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-15',
  },
  status: 'approved',
  items: [
    {
      id: 'poi_001',
      product: {
        id: 'prd_123',
        sku: 'LAPTOP-001',
        name: 'MacBook Pro 14',
        nameAr: 'ماك بوك برو 14',
        category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
        unit: 'piece',
        costPrice: { amount: 8000, currency: 'AED' },
        sellingPrice: { amount: 10999, currency: 'AED' },
        images: [],
        minStockLevel: 5,
        isActive: true,
        trackInventory: true,
        taxCode: 'VAT-STD',
        attributes: [],
        createdAt: '2024-01-10',
        updatedAt: '2024-01-15',
      },
      quantity: 5,
      receivedQuantity: 0,
      unitCost: { amount: 8000, currency: 'AED' },
      secondaryUnitCost: { amount: 15840, currency: 'CNY' },
      discountPercent: 10,
      discountAmount: { amount: 4000, currency: 'AED' },
      subtotal: { amount: 36000, currency: 'AED' },
      secondarySubtotal: { amount: 71280, currency: 'CNY' },
      vatAmount: { amount: 1800, currency: 'AED' },
      vatRate: 5,
      total: { amount: 37800, currency: 'AED' },
      secondaryTotal: { amount: 74844, currency: 'CNY' },
    },
    {
      id: 'poi_002',
      product: {
        id: 'prd_456',
        sku: 'PHONE-001',
        name: 'iPhone 15 Pro',
        nameAr: 'آيفون 15 برو',
        category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
        unit: 'piece',
        costPrice: { amount: 4200, currency: 'AED' },
        sellingPrice: { amount: 5999, currency: 'AED' },
        images: [],
        minStockLevel: 10,
        isActive: true,
        trackInventory: true,
        taxCode: 'VAT-STD',
        attributes: [],
        createdAt: '2024-01-10',
        updatedAt: '2024-01-15',
      },
      quantity: 10,
      receivedQuantity: 0,
      unitCost: { amount: 4200, currency: 'AED' },
      secondaryUnitCost: { amount: 8316, currency: 'CNY' },
      discountPercent: 0,
      discountAmount: { amount: 0, currency: 'AED' },
      subtotal: { amount: 42000, currency: 'AED' },
      secondarySubtotal: { amount: 83160, currency: 'CNY' },
      vatAmount: { amount: 2100, currency: 'AED' },
      vatRate: 5,
      total: { amount: 44100, currency: 'AED' },
      secondaryTotal: { amount: 87318, currency: 'CNY' },
    },
  ],
  subtotal: { amount: 78000, currency: 'AED' },
  discountAmount: { amount: 4000, currency: 'AED' },
  discountPercent: 5.13,
  vatAmount: { amount: 3900, currency: 'AED' },
  vatRate: 5,
  total: { amount: 81900, currency: 'AED' },
  secondarySubtotal: { amount: 154440, currency: 'CNY' },
  secondaryVatAmount: { amount: 7722, currency: 'CNY' },
  secondaryTotal: { amount: 162162, currency: 'CNY' },
  exchangeRate: 1.98,
  baseCurrency: 'AED',
  secondaryCurrency: 'CNY',
  notes: 'Rush delivery requested. Please include warranty cards for all items.',
  expectedDeliveryDate: '2024-01-25',
  warehouse: {
    id: 'wh_main',
    code: 'MAIN',
    name: 'Main Warehouse',
    nameAr: 'المستودع الرئيسي',
    type: 'main',
    address: { street: 'Industrial Area 5', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' },
    isDefault: true,
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  createdBy: {
    id: 'usr_001',
    email: 'admin@bazaarflow.com',
    firstName: 'Ahmed',
    lastName: 'Al-Maktoum',
    locale: 'en',
    role: 'company_admin',
    companyId: 'cmp_789',
    permissions: [],
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  createdAt: '2024-01-15T09:00:00Z',
  updatedAt: '2024-01-17T08:00:00Z',
};

// Status timeline steps
const STATUS_FLOW: PurchaseOrderStatus[] = [
  'draft',
  'pending_approval',
  'approved',
  'confirmed',
  'partially_received',
  'received',
];

interface TimelineStep {
  status: PurchaseOrderStatus;
  date?: string;
  isCurrent: boolean;
  isCompleted: boolean;
}

function getStatusTimeline(currentStatus: PurchaseOrderStatus): TimelineStep[] {
  const currentIndex = STATUS_FLOW.indexOf(currentStatus);
  return STATUS_FLOW.map((status, index) => ({
    status,
    isCurrent: status === currentStatus,
    isCompleted: index < currentIndex,
    date:
      status === 'draft'
        ? MOCK_PURCHASE_ORDER.createdAt
        : status === currentStatus
        ? MOCK_PURCHASE_ORDER.updatedAt
        : undefined,
  }));
}

export default function PurchaseOrderDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const t = useTranslations('purchases');
  const locale = useLocale();
  const router = useRouter();

  const po = MOCK_PURCHASE_ORDER;
  const timeline = getStatusTimeline(po.status);

  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [showReceiveDialog, setShowReceiveDialog] = useState(false);
  const [receiveQuantities, setReceiveQuantities] = useState<Record<string, number>>(
    Object.fromEntries(po.items.map((item) => [item.id, item.quantity]))
  );

  const getSupplierName = () => {
    if (locale === 'ar' && po.supplier.nameAr) return po.supplier.nameAr;
    return po.supplier.name;
  };

  const getWarehouseName = () => {
    if (locale === 'ar' && po.warehouse.nameAr) return po.warehouse.nameAr;
    return po.warehouse.name;
  };

  const getProductName = (item: PurchaseOrderItem) => {
    if (locale === 'ar' && item.product.nameAr) return item.product.nameAr;
    return item.product.name;
  };

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(
        locale === 'zh' ? 'zh-CN' : locale === 'ar' ? 'ar-AE' : 'en-AE',
        { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
      );
    } catch {
      return dateStr;
    }
  };

  // Action availability
  const canApprove = po.status === 'pending_approval';
  const canReceive = po.status === 'approved' || po.status === 'confirmed' || po.status === 'partially_received';
  const canCancel = po.status === 'draft' || po.status === 'pending_approval' || po.status === 'approved';
  const canEdit = po.status === 'draft';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">{po.orderNumber}</h1>
              <PurchaseStatusBadge status={po.status} />
            </div>
            <p className="text-muted-foreground mt-1">
              {t('detail.createdBy')} {po.createdBy.firstName} {po.createdBy.lastName} • {formatDate(po.createdAt)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {canEdit && (
            <Button variant="outline" onClick={() => router.push(`/${locale}/dashboard/purchases/new`)}>
              {t('detail.edit')}
            </Button>
          )}
          {canApprove && (
            <Button onClick={() => console.log('Approve PO', po.id)}>
              <CheckCircle2 className="w-4 h-4 me-2" />
              {t('detail.approve')}
            </Button>
          )}
          {canReceive && (
            <Button onClick={() => setShowReceiveDialog(true)}>
              <Package className="w-4 h-4 me-2" />
              {t('detail.receive')}
            </Button>
          )}
          {po.status === 'received' && (
            <Button variant="outline">
              <CreditCard className="w-4 h-4 me-2" />
              {t('detail.recordPayment')}
            </Button>
          )}
          {canCancel && (
            <Button variant="destructive" onClick={() => setShowCancelDialog(true)}>
              <XCircle className="w-4 h-4 me-2" />
              {t('detail.cancel')}
            </Button>
          )}
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">{t('detail.supplier')}</div>
            <div className="font-medium mt-1">{getSupplierName()}</div>
            {po.supplier.contactPerson && (
              <div className="text-sm text-muted-foreground mt-0.5">{po.supplier.contactPerson}</div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">{t('detail.warehouse')}</div>
            <div className="font-medium mt-1">{getWarehouseName()}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">{t('detail.totalAmount')}</div>
            <DualCurrencyDisplay
              primary={po.total}
              secondary={po.secondaryTotal}
              exchangeRate={po.exchangeRate}
              size="lg"
            />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">{t('detail.expectedDelivery')}</div>
            <div className="font-medium mt-1">
              {po.expectedDeliveryDate
                ? formatDate(po.expectedDeliveryDate)
                : '-'}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="items">
        <TabsList>
          <TabsTrigger value="items">
            <FileText className="w-4 h-4 me-2" />
            {t('detail.items')}
          </TabsTrigger>
          <TabsTrigger value="timeline">
            <Clock className="w-4 h-4 me-2" />
            {t('detail.timeline')}
          </TabsTrigger>
          <TabsTrigger value="notes">
            <FileText className="w-4 h-4 me-2" />
            {t('detail.notes')}
          </TabsTrigger>
        </TabsList>

        {/* Items Tab */}
        <TabsContent value="items">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('detail.itemProduct')}</TableHead>
                    <TableHead>{t('detail.itemSKU')}</TableHead>
                    <TableHead className="text-end">{t('detail.itemQty')}</TableHead>
                    <TableHead className="text-end">{t('detail.itemUnitCost')}</TableHead>
                    <TableHead className="text-end">{t('detail.itemDiscount')}</TableHead>
                    <TableHead className="text-end">{t('detail.itemSubtotal')}</TableHead>
                    <TableHead className="text-end">{t('detail.itemVAT')}</TableHead>
                    <TableHead className="text-end">{t('detail.itemTotal')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {po.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{getProductName(item)}</TableCell>
                      <TableCell className="text-muted-foreground">{item.product.sku}</TableCell>
                      <TableCell className="text-end">
                        {item.receivedQuantity > 0 && (
                          <span className="text-green-600 text-xs me-1">
                            ({item.receivedQuantity} {t('detail.received')})
                          </span>
                        )}
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-end">
                        <DualCurrencyDisplay
                          primary={item.unitCost}
                          secondary={item.secondaryUnitCost}
                          size="sm"
                        />
                      </TableCell>
                      <TableCell className="text-end">
                        {item.discountPercent ? `${item.discountPercent}%` : '-'}
                      </TableCell>
                      <TableCell className="text-end">
                        <DualCurrencyDisplay
                          primary={item.subtotal}
                          secondary={item.secondarySubtotal}
                          size="sm"
                        />
                      </TableCell>
                      <TableCell className="text-end">
                        {formatCurrency(item.vatAmount.amount, item.vatAmount.currency as 'CNY' | 'AED')}
                      </TableCell>
                      <TableCell className="text-end font-medium">
                        <DualCurrencyDisplay
                          primary={item.total}
                          secondary={item.secondaryTotal}
                          size="sm"
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Totals */}
              <div className="border-t p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('detail.subtotal')}</span>
                  <DualCurrencyDisplay
                    primary={po.subtotal}
                    secondary={po.secondarySubtotal}
                    size="sm"
                  />
                </div>
                {po.discountPercent && po.discountPercent > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {t('detail.discount')} ({po.discountPercent.toFixed(1)}%)
                    </span>
                    <span className="text-destructive">
                      -{formatCurrency(po.discountAmount.amount, po.discountAmount.currency as 'CNY' | 'AED')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t('detail.vat')} ({po.vatRate}%)</span>
                  <DualCurrencyDisplay
                    primary={po.vatAmount}
                    secondary={po.secondaryVatAmount}
                    size="sm"
                  />
                </div>
                <hr />
                <div className="flex justify-between font-bold text-lg">
                  <span>{t('detail.total')}</span>
                  <DualCurrencyDisplay
                    primary={po.total}
                    secondary={po.secondaryTotal}
                    exchangeRate={po.exchangeRate}
                    size="lg"
                  />
                </div>
                <div className="flex justify-end text-xs text-muted-foreground">
                  {t('detail.exchangeRate')}: 1 {po.baseCurrency} = {po.exchangeRate} {po.secondaryCurrency}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {timeline.map((step, index) => (
                  <div key={step.status} className="flex items-start gap-4">
                    {/* Icon */}
                    <div className="flex flex-col items-center">
                      {step.isCompleted ? (
                        <CheckCircle2 className="w-6 h-6 text-green-500" />
                      ) : step.isCurrent ? (
                        <Clock className="w-6 h-6 text-primary" />
                      ) : (
                        <div className="w-6 h-6 rounded-full border-2 border-muted-foreground/30" />
                      )}
                      {index < timeline.length - 1 && (
                        <div
                          className={`w-0.5 h-8 ${
                            step.isCompleted ? 'bg-green-500' : 'bg-muted-foreground/20'
                          }`}
                        />
                      )}
                    </div>
                    {/* Content */}
                    <div>
                      <p className={`font-medium ${step.isCurrent ? 'text-primary' : ''}`}>
                        {t(`status.${step.status}`)}
                      </p>
                      {step.date && (
                        <p className="text-sm text-muted-foreground">{formatDate(step.date)}</p>
                      )}
                    </div>
                  </div>
                ))}

                {po.status === 'cancelled' && (
                  <div className="flex items-start gap-4 mt-4">
                    <XCircle className="w-6 h-6 text-destructive" />
                    <div>
                      <p className="font-medium text-destructive">{t('status.cancelled')}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notes Tab */}
        <TabsContent value="notes">
          <Card>
            <CardContent className="pt-6">
              {po.notes ? (
                <p className="text-sm whitespace-pre-wrap">{po.notes}</p>
              ) : (
                <p className="text-sm text-muted-foreground">{t('detail.noNotes')}</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Cancel Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-destructive" />
              {t('detail.cancelOrder')}
            </DialogTitle>
            <DialogDescription>{t('detail.cancelConfirm')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t('detail.cancelReason')}</Label>
              <Input
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder={t('detail.cancelReasonPlaceholder')}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              {t('detail.keepOrder')}
            </Button>
            <Button
              variant="destructive"
              disabled={!cancelReason}
              onClick={() => {
                console.log('Cancel PO', po.id, cancelReason);
                setShowCancelDialog(false);
              }}
            >
              {t('detail.confirmCancel')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receive Dialog */}
      <Dialog open={showReceiveDialog} onOpenChange={setShowReceiveDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="w-5 h-5" />
              {t('detail.receiveGoods')}
            </DialogTitle>
            <DialogDescription>{t('detail.receiveGoodsDesc')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('detail.itemProduct')}</TableHead>
                  <TableHead className="text-end">{t('detail.itemQty')}</TableHead>
                  <TableHead className="text-end">{t('detail.receivedQty')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {po.items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{getProductName(item)}</TableCell>
                    <TableCell className="text-end">{item.quantity}</TableCell>
                    <TableCell className="text-end">
                      <Input
                        type="number"
                        min={0}
                        max={item.quantity - item.receivedQuantity}
                        value={receiveQuantities[item.id] || 0}
                        onChange={(e) =>
                          setReceiveQuantities((prev) => ({
                            ...prev,
                            [item.id]: Number(e.target.value),
                          }))
                        }
                        className="w-20 text-end"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowReceiveDialog(false)}>
              {t('detail.cancelBtn')}
            </Button>
            <Button
              onClick={() => {
                console.log('Receive PO items', po.id, receiveQuantities);
                setShowReceiveDialog(false);
              }}
            >
              <Package className="w-4 h-4 me-2" />
              {t('detail.confirmReceive')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
