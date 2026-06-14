'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { Plus, Search, Eye } from 'lucide-react';
import { SalesStatusBadge, PaymentStatusBadge } from '@/components/sales';
import { formatCurrency } from '@/lib/utils';
import type { SalesOrderStatus, PaymentStatus, SalesOrder } from '../../../../../../shared/types/api';

// ============================================================================
// Mock Data
// ============================================================================

const mockSalesOrders: SalesOrder[] = [
  {
    id: 'so_001',
    orderNumber: 'SO-2024-0001',
    customer: { id: 'cust_001', customerNumber: 'CUST-001', type: 'company', name: 'Dubai Electronics', nameAr: 'إلكترونيات دبي', phone: '+97142345678', currentBalance: { amount: 25000, currency: 'AED' }, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', vatNumber: '123456789000002' },
    status: 'confirmed',
    items: [],
    subtotal: { amount: 19898.1, currency: 'AED' },
    discountAmount: { amount: 1099.9, currency: 'AED' },
    discountPercent: 5,
    vatAmount: { amount: 994.905, currency: 'AED' },
    vatRate: 5,
    total: { amount: 20893.005, currency: 'AED' },
    secondaryTotal: { amount: 38843.78, currency: 'CNY' },
    exchangeRate: 1.86,
    baseCurrency: 'AED',
    secondaryCurrency: 'CNY',
    paymentMethod: 'bank_transfer',
    paymentStatus: 'pending',
    paidAmount: { amount: 0, currency: 'AED' },
    dueAmount: { amount: 20893.005, currency: 'AED' },
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_001', permissions: [], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', isActive: true },
    createdAt: '2024-01-15T14:00:00Z',
    updatedAt: '2024-01-15T14:00:00Z',
  },
  {
    id: 'so_002',
    orderNumber: 'SO-2024-0002',
    customer: { id: 'cust_002', customerNumber: 'CUST-002', type: 'company', name: 'Gulf Trading Co', nameAr: 'شركة الخليج التجارية', phone: '+97143456789', currentBalance: { amount: 15000, currency: 'AED' }, isActive: true, createdAt: '2024-01-02T00:00:00Z', updatedAt: '2024-01-02T00:00:00Z' },
    status: 'shipped',
    items: [],
    subtotal: { amount: 45000, currency: 'AED' },
    discountAmount: { amount: 0, currency: 'AED' },
    vatAmount: { amount: 2250, currency: 'AED' },
    vatRate: 5,
    total: { amount: 47250, currency: 'AED' },
    baseCurrency: 'AED',
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    paidAmount: { amount: 47250, currency: 'AED' },
    dueAmount: { amount: 0, currency: 'AED' },
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_001', permissions: [], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', isActive: true },
    createdAt: '2024-01-14T10:00:00Z',
    updatedAt: '2024-01-14T10:00:00Z',
  },
  {
    id: 'so_003',
    orderNumber: 'SO-2024-0003',
    customer: { id: 'cust_003', customerNumber: 'CUST-003', type: 'individual', name: 'Mohammed Al-Rashid', nameAr: 'محمد الراشد', phone: '+966501234567', currentBalance: { amount: 0, currency: 'SAR' }, isActive: true, createdAt: '2024-01-03T00:00:00Z', updatedAt: '2024-01-03T00:00:00Z', vatNumber: '123456789000003' },
    status: 'draft',
    items: [],
    subtotal: { amount: 12000, currency: 'SAR' },
    discountAmount: { amount: 0, currency: 'SAR' },
    vatAmount: { amount: 1800, currency: 'SAR' },
    vatRate: 15,
    total: { amount: 13800, currency: 'SAR' },
    baseCurrency: 'SAR',
    paymentStatus: 'pending',
    paidAmount: { amount: 0, currency: 'SAR' },
    dueAmount: { amount: 13800, currency: 'SAR' },
    warehouse: { id: 'wh_riyadh', code: 'RYD', name: 'Riyadh Warehouse', nameAr: 'مستودع الرياض', type: 'branch', address: { street: 'King Fahd Road', city: 'Riyadh', state: 'Riyadh', country: 'SA', countryCode: 'SA' }, isDefault: false, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_001', permissions: [], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', isActive: true },
    createdAt: '2024-01-16T09:00:00Z',
    updatedAt: '2024-01-16T09:00:00Z',
  },
  {
    id: 'so_004',
    orderNumber: 'SO-2024-0004',
    customer: { id: 'cust_001', customerNumber: 'CUST-001', type: 'company', name: 'Dubai Electronics', nameAr: 'إلكترونيات دبي', phone: '+97142345678', currentBalance: { amount: 25000, currency: 'AED' }, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    status: 'delivered',
    items: [],
    subtotal: { amount: 89500, currency: 'AED' },
    discountAmount: { amount: 4475, currency: 'AED' },
    discountPercent: 5,
    vatAmount: { amount: 4251.25, currency: 'AED' },
    vatRate: 5,
    total: { amount: 89276.25, currency: 'AED' },
    secondaryTotal: { amount: 165908.03, currency: 'CNY' },
    exchangeRate: 1.86,
    baseCurrency: 'AED',
    secondaryCurrency: 'CNY',
    paymentMethod: 'bank_transfer',
    paymentStatus: 'partial',
    paidAmount: { amount: 50000, currency: 'AED' },
    dueAmount: { amount: 39276.25, currency: 'AED' },
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_001', permissions: [], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', isActive: true },
    createdAt: '2024-01-12T16:00:00Z',
    updatedAt: '2024-01-12T16:00:00Z',
  },
  {
    id: 'so_005',
    orderNumber: 'SO-2024-0005',
    customer: { id: 'cust_004', customerNumber: 'CUST-004', type: 'company', name: 'Abu Dhabi Tech', nameAr: 'تقنية أبوظبي', phone: '+97126543210', currentBalance: { amount: 0, currency: 'AED' }, isActive: true, createdAt: '2024-01-05T00:00:00Z', updatedAt: '2024-01-05T00:00:00Z' },
    status: 'cancelled',
    items: [],
    subtotal: { amount: 35000, currency: 'AED' },
    discountAmount: { amount: 0, currency: 'AED' },
    vatAmount: { amount: 1750, currency: 'AED' },
    vatRate: 5,
    total: { amount: 36750, currency: 'AED' },
    baseCurrency: 'AED',
    paymentStatus: 'pending',
    paidAmount: { amount: 0, currency: 'AED' },
    dueAmount: { amount: 36750, currency: 'AED' },
    warehouse: { id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي', type: 'main', address: { street: 'Industrial Area', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' }, isDefault: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    createdBy: { id: 'usr_001', email: 'admin@bazaarflow.com', firstName: 'Ahmed', lastName: 'Al-Maktoum', locale: 'en', role: 'company_admin', companyId: 'cmp_001', permissions: [], createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z', isActive: true },
    createdAt: '2024-01-10T08:00:00Z',
    updatedAt: '2024-01-10T08:00:00Z',
  },
];

// ============================================================================
// Page Component
// ============================================================================

export default function SalesListPage() {
  const t = useTranslations('sales');
  const tc = useTranslations('common');
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Filter orders
  const filteredOrders = mockSalesOrders.filter((order) => {
    const matchesSearch =
      !searchQuery ||
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || order.paymentStatus === paymentFilter;
    return matchesSearch && matchesStatus && matchesPayment;
  });

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / pageSize));
  const paginatedOrders = filteredOrders.slice((page - 1) * pageSize, page * pageSize);

  // Stats
  const totalSales = mockSalesOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total.amount, 0);
  const totalVat = mockSalesOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.vatAmount.amount, 0);
  const pendingCount = mockSalesOrders.filter((o) => o.status === 'pending' || o.status === 'draft').length;
  const overdueCount = mockSalesOrders.filter((o) => o.paymentStatus === 'overdue').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('title')}</h1>
          <p className="text-muted-foreground mt-1">{t('subtitle')}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push('./sales/customers')}>
            {t('manageCustomers')}
          </Button>
          <Button onClick={() => router.push('./sales/new')}>
            <Plus className="h-4 w-4 me-2" />
            {t('newOrder')}
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{t('stats.totalSales')}</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(totalSales, 'AED')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{t('stats.totalVat')}</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(totalVat, 'AED')}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{t('stats.pendingOrders')}</p>
            <p className="text-2xl font-bold mt-1">{pendingCount}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-muted-foreground">{t('stats.overduePayments')}</p>
            <p className="text-2xl font-bold mt-1 text-destructive">{overdueCount}</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="ps-9"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(v) => {
                setStatusFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder={t('filterByStatus')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allStatuses')}</SelectItem>
                <SelectItem value="draft">{t('status.draft')}</SelectItem>
                <SelectItem value="pending">{t('status.pending')}</SelectItem>
                <SelectItem value="confirmed">{t('status.confirmed')}</SelectItem>
                <SelectItem value="shipped">{t('status.shipped')}</SelectItem>
                <SelectItem value="delivered">{t('status.delivered')}</SelectItem>
                <SelectItem value="completed">{t('status.completed')}</SelectItem>
                <SelectItem value="cancelled">{t('status.cancelled')}</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={paymentFilter}
              onValueChange={(v) => {
                setPaymentFilter(v);
                setPage(1);
              }}
            >
              <SelectTrigger className="w-[160px]">
                <SelectValue placeholder={t('filterByPayment')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allPayments')}</SelectItem>
                <SelectItem value="pending">{t('paymentStatus.pending')}</SelectItem>
                <SelectItem value="partial">{t('paymentStatus.partial')}</SelectItem>
                <SelectItem value="paid">{t('paymentStatus.paid')}</SelectItem>
                <SelectItem value="overdue">{t('paymentStatus.overdue')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('table.orderNumber')}</TableHead>
                <TableHead>{t('table.customer')}</TableHead>
                <TableHead className="text-end">{t('table.amount')}</TableHead>
                <TableHead>{t('table.currency')}</TableHead>
                <TableHead className="text-end">{t('table.vat')}</TableHead>
                <TableHead>{t('table.status')}</TableHead>
                <TableHead>{t('table.paymentStatus')}</TableHead>
                <TableHead>{t('table.date')}</TableHead>
                <TableHead className="text-end">{tc('actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    {tc('noData')}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedOrders.map((order) => (
                  <TableRow key={order.id} className="cursor-pointer" onClick={() => router.push(`./sales/${order.id}`)}>
                    <TableCell className="font-medium">{order.orderNumber}</TableCell>
                    <TableCell>
                      <div>
                        <p>{order.customer.name}</p>
                        {order.customer.vatNumber && (
                          <p className="text-xs text-muted-foreground">VAT: {order.customer.vatNumber}</p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-end font-medium">
                      {formatCurrency(order.total.amount, order.total.currency as 'CNY' | 'AED')}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-medium px-2 py-0.5 rounded bg-muted">
                        {order.baseCurrency}
                      </span>
                    </TableCell>
                    <TableCell className="text-end">
                      {formatCurrency(order.vatAmount.amount, order.vatAmount.currency as 'CNY' | 'AED')}
                      <span className="text-xs text-muted-foreground ms-1">({order.vatRate}%)</span>
                    </TableCell>
                    <TableCell>
                      <SalesStatusBadge status={order.status} />
                    </TableCell>
                    <TableCell>
                      <PaymentStatusBadge status={order.paymentStatus} />
                    </TableCell>
                    <TableCell className="text-sm">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`./sales/${order.id}`);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                {t('pagination.showing', { from: (page - 1) * pageSize + 1, to: Math.min(page * pageSize, filteredOrders.length), total: filteredOrders.length })}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  {t('pagination.prev')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  {t('pagination.next')}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
