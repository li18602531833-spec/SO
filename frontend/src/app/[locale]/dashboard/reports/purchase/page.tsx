'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ShoppingCart } from 'lucide-react';
import { DateRangePicker } from '@/components/reports/DateRangePicker';
import { ReportCard } from '@/components/reports/ReportCard';
import { SimpleBarChart } from '@/components/reports/SimpleBarChart';
import { WarehouseSelector } from '@/components/inventory/WarehouseSelector';
import { usePurchaseReport } from '@/hooks/useReports';
import { useWarehouses } from '@/hooks/useInventory';
import { formatCurrency } from '@/lib/utils';
import { useAppStore } from '@/store/useStore';

export default function PurchaseReportPage() {
  const t = useTranslations();
  const { currency } = useAppStore();
  const { data } = usePurchaseReport();
  const { warehouses } = useWarehouses();

  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-01-31');
  const [groupBy, setGroupBy] = useState<string>('week');
  const [warehouseId, setWarehouseId] = useState('all');

  const chartData = data.items.map((item) => ({
    label: item.period.replace('2024-', ''),
    value: item.purchases,
    color: '#3b82f6',
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <ShoppingCart className="w-8 h-8 text-blue-600" />
          {t('reports.types.purchase.title')}
        </h1>
        <p className="text-muted-foreground mt-1">{t('reports.types.purchase.description')}</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onStartDateChange={setStartDate}
              onEndDateChange={setEndDate}
              className="flex-1"
            />
            <Select value={groupBy} onValueChange={setGroupBy}>
              <SelectTrigger className="w-full lg:w-[160px]">
                <SelectValue placeholder={t('reports.groupBy')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">{t('reports.groupByDay')}</SelectItem>
                <SelectItem value="week">{t('reports.groupByWeek')}</SelectItem>
                <SelectItem value="month">{t('reports.groupByMonth')}</SelectItem>
              </SelectContent>
            </Select>
            <WarehouseSelector
              warehouses={warehouses}
              value={warehouseId}
              onValueChange={setWarehouseId}
              className="w-full lg:w-[220px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <ReportCard
          title={t('reports.totalPurchases')}
          description={t('reports.selectedPeriod')}
          icon={ShoppingCart}
          value={formatCurrency(data.totalPurchases, currency)}
          trend={{ value: 5.2, isPositive: false }}
        />
        <ReportCard
          title={t('reports.totalOrders')}
          description={t('reports.selectedPeriod')}
          icon={ShoppingCart}
          value={data.totalOrders}
          trend={{ value: 2.1, isPositive: true }}
        />
        <ReportCard
          title={t('reports.avgOrderValue')}
          description={t('reports.selectedPeriod')}
          icon={ShoppingCart}
          value={formatCurrency(data.averageOrderValue, currency)}
          trend={{ value: 1.5, isPositive: false }}
        />
      </div>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>{t('reports.purchaseTrend')}</CardTitle>
        </CardHeader>
        <CardContent>
          <SimpleBarChart
            data={chartData}
            formatValue={(v) => formatCurrency(v, currency)}
            height={250}
          />
        </CardContent>
      </Card>

      {/* Detail Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t('reports.purchaseDetail')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('reports.period')}</TableHead>
                <TableHead className="text-end">{t('reports.purchaseAmount')}</TableHead>
                <TableHead className="text-end">{t('reports.orderCount')}</TableHead>
                <TableHead className="text-end">{t('reports.avgOrderValue')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{item.period}</TableCell>
                  <TableCell className="text-end">
                    {formatCurrency(item.purchases, currency)}
                  </TableCell>
                  <TableCell className="text-end">{item.orders}</TableCell>
                  <TableCell className="text-end">
                    {formatCurrency(item.avgOrderValue, currency)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
