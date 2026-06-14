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
import { Badge } from '@/components/ui/badge';
import { BarChart3 } from 'lucide-react';
import { DateRangePicker } from '@/components/reports/DateRangePicker';
import { ReportCard } from '@/components/reports/ReportCard';
import { SimpleBarChart } from '@/components/reports/SimpleBarChart';
import { WarehouseSelector } from '@/components/inventory/WarehouseSelector';
import { useProfitReport } from '@/hooks/useReports';
import { useWarehouses } from '@/hooks/useInventory';
import { formatCurrency } from '@/lib/utils';
import { useAppStore } from '@/store/useStore';

export default function ProfitReportPage() {
  const t = useTranslations();
  const { currency } = useAppStore();
  const { data } = useProfitReport();
  const { warehouses } = useWarehouses();

  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-01-31');
  const [warehouseId, setWarehouseId] = useState('all');

  // Revenue vs Cost chart data
  const revenueCostData = data.items.map((item) => ({
    label: item.period.replace('2024-', ''),
    value: item.revenue,
  }));

  const grossProfitData = data.items.map((item) => ({
    label: item.period.replace('2024-', ''),
    value: item.grossProfit,
    color: '#8b5cf6',
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <BarChart3 className="w-8 h-8 text-purple-600" />
          {t('reports.types.profit.title')}
        </h1>
        <p className="text-muted-foreground mt-1">{t('reports.types.profit.description')}</p>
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <ReportCard
          title={t('reports.totalRevenue')}
          description="AED"
          icon={BarChart3}
          value={formatCurrency(data.totalRevenue, currency)}
          trend={{ value: 12.5, isPositive: true }}
        />
        <ReportCard
          title={t('reports.totalCost')}
          description="CNY"
          icon={BarChart3}
          value={formatCurrency(data.totalCost, 'CNY')}
          trend={{ value: 5.2, isPositive: false }}
        />
        <ReportCard
          title={t('reports.grossProfit')}
          description={`${data.grossMargin}% ${t('reports.margin')}`}
          icon={BarChart3}
          value={formatCurrency(data.grossProfit, currency)}
          trend={{ value: 8.7, isPositive: true }}
        />
        <ReportCard
          title={t('reports.netProfit')}
          description={`${data.netMargin}% ${t('reports.margin')}`}
          icon={BarChart3}
          value={formatCurrency(data.netProfit, currency)}
          trend={{ value: 10.2, isPositive: true }}
        />
      </div>

      {/* Profit Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('reports.revenueTrend')}</CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={revenueCostData}
              formatValue={(v) => formatCurrency(v, currency)}
              height={220}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('reports.grossProfitTrend')}</CardTitle>
          </CardHeader>
          <CardContent>
            <SimpleBarChart
              data={grossProfitData}
              formatValue={(v) => formatCurrency(v, currency)}
              height={220}
            />
          </CardContent>
        </Card>
      </div>

      {/* Exchange Gain/Loss Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t('reports.exchangeGainLoss')}</CardTitle>
          <Badge variant={data.exchangeGainLoss >= 0 ? 'success' : 'destructive'}>
            {data.exchangeGainLoss >= 0 ? '+' : ''}{formatCurrency(data.exchangeGainLoss, currency)}
          </Badge>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {t('reports.exchangeGainLossDesc')}
          </p>
        </CardContent>
      </Card>

      {/* Detail Table: CNY Cost vs AED Revenue */}
      <Card>
        <CardHeader>
          <CardTitle>{t('reports.profitDetail')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('reports.period')}</TableHead>
                <TableHead className="text-end">{t('reports.revenueAED')}</TableHead>
                <TableHead className="text-end">{t('reports.costCNY')}</TableHead>
                <TableHead className="text-end">{t('reports.grossProfit')}</TableHead>
                <TableHead className="text-end">{t('reports.exchangeGainLoss')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.items.map((item, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{item.period}</TableCell>
                  <TableCell className="text-end">
                    {formatCurrency(item.revenueAED, 'AED')}
                  </TableCell>
                  <TableCell className="text-end">
                    ¥{item.costCNY.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-end">
                    <span className={item.grossProfit >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(item.grossProfit, currency)}
                    </span>
                  </TableCell>
                  <TableCell className="text-end">
                    <span className={item.exchangeGainLoss >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {item.exchangeGainLoss >= 0 ? '+' : ''}{formatCurrency(item.exchangeGainLoss, currency)}
                    </span>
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
