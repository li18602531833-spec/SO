/**
 * Purchase Order List Page
 * Displays paginated list of purchase orders with filters and search
 */

'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { useAppStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { PurchaseStatusBadge } from '@/components/purchases/PurchaseStatusBadge';
import { DualCurrencyDisplay } from '@/components/purchases/DualCurrencyDisplay';
import { usePurchaseOrders } from '@/hooks/usePurchases';
import { formatCurrency } from '@/lib/utils';
import {
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  ShoppingCart,
  Filter,
  Building2,
} from 'lucide-react';
import type { PurchaseOrderStatus, PurchaseOrder } from '../../../../../../shared/types/api';

// Mock data for demo (when API is not available)
const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'po_001',
    orderNumber: 'PO-2024-0001',
    supplier: { id: 'sup_001', supplierNumber: 'SUP-001', name: 'Tech Distributors LLC', nameAr: 'موزعو التقنية', phone: '+97142345679', currentBalance: { amount: -75000, currency: 'AED' }, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-15' },
    status: 'received',
    items: [],
    subtotal: { amount: 36000, currency: 'AED' },
    discountAmount: { amount: 4000, currency: 'AED' },
    vatAmount: { amount: 1800, currency: 'AED' },
    vatRate: 5,
    total: { amount: 37800, currency: 'AED' },
    secondaryTotal: { amount: 74844, currency: 'CNY' },
    exchangeRate: 1.98,
    baseCurrency: 'AED',
    secondaryCurrency: 'CNY',
    expectedDeliveryDate: '2024-01-20',
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area 5', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_789', permissions: [], isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-01-20T14:00:00Z',
  },
  {
    id: 'po_002',
    orderNumber: 'PO-2024-0002',
    supplier: { id: 'sup_002', supplierNumber: 'SUP-002', name: 'China Electronics Direct', nameAr: 'إلكترونيات الصين مباشرة', phone: '+861234567890', currentBalance: { amount: -120000, currency: 'CNY' }, isActive: true, createdAt: '2024-01-05', updatedAt: '2024-01-15' },
    status: 'approved',
    items: [],
    subtotal: { amount: 102000, currency: 'AED' },
    discountAmount: { amount: 5100, currency: 'AED' },
    vatAmount: { amount: 5100, currency: 'AED' },
    vatRate: 5,
    total: { amount: 107100, currency: 'AED' },
    secondaryTotal: { amount: 212058, currency: 'CNY' },
    exchangeRate: 1.98,
    baseCurrency: 'AED',
    secondaryCurrency: 'CNY',
    expectedDeliveryDate: '2024-01-25',
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area 5', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_789', permissions: [], isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdAt: '2024-01-16T10:30:00Z',
    updatedAt: '2024-01-17T08:00:00Z',
  },
  {
    id: 'po_003',
    orderNumber: 'PO-2024-0003',
    supplier: { id: 'sup_003', supplierNumber: 'SUP-003', name: 'Gulf Mobile Accessories', nameAr: 'إكسسوارات الخليج للهواتف', phone: '+971501234567', currentBalance: { amount: -25000, currency: 'AED' }, isActive: true, createdAt: '2024-01-10', updatedAt: '2024-01-15' },
    status: 'pending_approval',
    items: [],
    subtotal: { amount: 15000, currency: 'AED' },
    discountAmount: { amount: 0, currency: 'AED' },
    vatAmount: { amount: 750, currency: 'AED' },
    vatRate: 5,
    total: { amount: 15750, currency: 'AED' },
    secondaryTotal: { amount: 31185, currency: 'CNY' },
    exchangeRate: 1.98,
    baseCurrency: 'AED',
    secondaryCurrency: 'CNY',
    expectedDeliveryDate: '2024-02-01',
    warehouse: { id: 'wh_branch', code: 'BRANCH', name: 'Branch Warehouse', nameAr: 'مستودع الفرع', type: 'branch', address: { street: 'Business Bay', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: false, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdBy: { id: 'usr_002', email: 'purchaser@bazaarflow.com', firstName: 'Li', lastName: 'Wei', locale: 'zh', role: 'purchaser', companyId: 'cmp_789', permissions: [], isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdAt: '2024-01-18T11:00:00Z',
    updatedAt: '2024-01-18T11:00:00Z',
  },
  {
    id: 'po_004',
    orderNumber: 'PO-2024-0004',
    supplier: { id: 'sup_001', supplierNumber: 'SUP-001', name: 'Tech Distributors LLC', nameAr: 'موزعو التقنية', phone: '+97142345679', currentBalance: { amount: -75000, currency: 'AED' }, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-15' },
    status: 'draft',
    items: [],
    subtotal: { amount: 45000, currency: 'CNY' },
    discountAmount: { amount: 0, currency: 'CNY' },
    vatAmount: { amount: 2250, currency: 'CNY' },
    vatRate: 5,
    total: { amount: 47250, currency: 'CNY' },
    secondaryTotal: { amount: 23863, currency: 'AED' },
    exchangeRate: 0.505,
    baseCurrency: 'CNY',
    secondaryCurrency: 'AED',
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area 5', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdBy: { id: 'usr_002', email: 'purchaser@bazaarflow.com', firstName: 'Li', lastName: 'Wei', locale: 'zh', role: 'purchaser', companyId: 'cmp_789', permissions: [], isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdAt: '2024-01-19T14:00:00Z',
    updatedAt: '2024-01-19T14:00:00Z',
  },
  {
    id: 'po_005',
    orderNumber: 'PO-2024-0005',
    supplier: { id: 'sup_004', supplierNumber: 'SUP-004', name: 'Shenzhen Wholesale Co.', nameAr: 'شنتشن للجملة', phone: '+867551234567', currentBalance: { amount: -500000, currency: 'CNY' }, isActive: true, createdAt: '2024-01-02', updatedAt: '2024-01-15' },
    status: 'partially_received',
    items: [],
    subtotal: { amount: 200000, currency: 'AED' },
    discountAmount: { amount: 10000, currency: 'AED' },
    vatAmount: { amount: 9500, currency: 'AED' },
    vatRate: 5,
    total: { amount: 199500, currency: 'AED' },
    secondaryTotal: { amount: 395010, currency: 'CNY' },
    exchangeRate: 1.98,
    baseCurrency: 'AED',
    secondaryCurrency: 'CNY',
    expectedDeliveryDate: '2024-01-22',
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area 5', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_789', permissions: [], isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdAt: '2024-01-12T08:00:00Z',
    updatedAt: '2024-01-21T16:00:00Z',
  },
  {
    id: 'po_006',
    orderNumber: 'PO-2024-0006',
    supplier: { id: 'sup_003', supplierNumber: 'SUP-003', name: 'Gulf Mobile Accessories', nameAr: 'إكسسوارات الخليج للهواتف', phone: '+971501234567', currentBalance: { amount: -25000, currency: 'AED' }, isActive: true, createdAt: '2024-01-10', updatedAt: '2024-01-15' },
    status: 'cancelled',
    items: [],
    subtotal: { amount: 8000, currency: 'AED' },
    discountAmount: { amount: 0, currency: 'AED' },
    vatAmount: { amount: 400, currency: 'AED' },
    vatRate: 5,
    total: { amount: 8400, currency: 'AED' },
    exchangeRate: 1,
    baseCurrency: 'AED',
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area 5', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdBy: { id: 'usr_002', email: 'purchaser@bazaarflow.com', firstName: 'Li', lastName: 'Wei', locale: 'zh', role: 'purchaser', companyId: 'cmp_789', permissions: [], isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' },
    createdAt: '2024-01-10T09:00:00Z',
    updatedAt: '2024-01-11T10:00:00Z',
  },
];

const STATUS_OPTIONS: (PurchaseOrderStatus | 'all')[] = [
  'all',
  'draft',
  'pending_approval',
  'approved',
  'sent',
  'confirmed',
  'partially_received',
  'received',
  'cancelled',
];

const PAGE_SIZE = 10;

export default function PurchasesListPage() {
  const t = useTranslations('purchases');
  const locale = useLocale();
  const router = useRouter();
  const { currency } = useAppStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<PurchaseOrderStatus | 'all'>('all');
  const [page, setPage] = useState(1);

  // Use mock data for demo; in production this would be:
  // const { data, isLoading } = usePurchaseOrders({ page, limit: PAGE_SIZE, status: statusFilter === 'all' ? undefined : statusFilter, search });
  const purchaseOrders = MOCK_PURCHASE_ORDERS;

  // Client-side filter for demo
  const filteredOrders = useMemo(() => {
    let result = purchaseOrders;
    if (statusFilter !== 'all') {
      result = result.filter((po) => po.status === statusFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (po) =>
          po.orderNumber.toLowerCase().includes(q) ||
          po.supplier.name.toLowerCase().includes(q) ||
          (po.supplier.nameAr && po.supplier.nameAr.includes(q))
      );
    }
    return result;
  }, [purchaseOrders, statusFilter, search]);

  const totalPages = Math.ceil(filteredOrders.length / PAGE_SIZE);
  const paginatedOrders = filteredOrders.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const formatDate = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleDateString(locale === 'zh' ? 'zh-CN' : locale === 'ar' ? 'ar-AE' : 'en-AE', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  const getSupplierName = (supplier: PurchaseOrder['supplier']) => {
    if (locale === 'ar' && supplier.nameAr) return supplier.nameAr;
    return supplier.name;
  };

  // Summary stats
  const totalAmount = filteredOrders
    .filter((po) => po.status !== 'cancelled')
    .reduce((sum, po) => sum + po.total.amount, 0);
  const pendingCount = filteredOrders.filter(
    (po) => po.status === 'pending_approval' || po.status === 'draft'
  ).length;
  const receivedCount = filteredOrders.filter((po) => po.status === 'received').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('list.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('list.subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push(`/${locale}/dashboard/purchases/suppliers`)}>
            <Building2 className="w-4 h-4 me-2" />
            {t('list.suppliers')}
          </Button>
          <Button onClick={() => router.push(`/${locale}/dashboard/purchases/new`)}>
            <Plus className="w-4 h-4 me-2" />
            {t('list.newOrder')}
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">{t('list.totalAmount')}</div>
            <div className="text-2xl font-bold mt-1">
              {formatCurrency(totalAmount, currency)}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">{t('list.pendingCount')}</div>
            <div className="text-2xl font-bold mt-1">{pendingCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-sm text-muted-foreground">{t('list.receivedCount')}</div>
            <div className="text-2xl font-bold mt-1">{receivedCount}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder={t('list.searchPlaceholder')}
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="ps-9"
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v as PurchaseOrderStatus | 'all');
                setPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="w-4 h-4 me-2 text-muted-foreground" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === 'all' ? t('list.allStatuses') : t(`status.${status}`)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('list.orderNumber')}</TableHead>
                <TableHead>{t('list.supplier')}</TableHead>
                <TableHead className="text-end">{t('list.amount')}</TableHead>
                <TableHead>{t('list.currency')}</TableHead>
                <TableHead>{t('list.status.label')}</TableHead>
                <TableHead>{t('list.date')}</TableHead>
                <TableHead className="text-end">{t('list.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-20" />
                    <p>{t('list.noOrders')}</p>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedOrders.map((po) => (
                  <TableRow
                    key={po.id}
                    className="cursor-pointer"
                    onClick={() => router.push(`/${locale}/dashboard/purchases/${po.id}`)}
                  >
                    <TableCell className="font-medium">{po.orderNumber}</TableCell>
                    <TableCell>{getSupplierName(po.supplier)}</TableCell>
                    <TableCell className="text-end">
                      <DualCurrencyDisplay
                        primary={po.total}
                        secondary={po.secondaryTotal}
                        exchangeRate={po.exchangeRate}
                        size="sm"
                      />
                    </TableCell>
                    <TableCell>
                      <span className="text-xs text-muted-foreground">
                        {po.baseCurrency}
                        {po.secondaryCurrency && ` / ${po.secondaryCurrency}`}
                      </span>
                    </TableCell>
                    <TableCell>
                      <PurchaseStatusBadge status={po.status} />
                    </TableCell>
                    <TableCell>{formatDate(po.createdAt)}</TableCell>
                    <TableCell className="text-end">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/${locale}/dashboard/purchases/${po.id}`);
                        }}
                      >
                        {t('list.view')}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {t('list.showing')} {(page - 1) * PAGE_SIZE + 1}-{Math.min(page * PAGE_SIZE, filteredOrders.length)} {t('list.of')} {filteredOrders.length}
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <span className="text-sm">
              {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
