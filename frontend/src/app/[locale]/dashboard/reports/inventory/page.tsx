'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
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
import { Package } from 'lucide-react';
import { WarehouseSelector } from '@/components/inventory/WarehouseSelector';
import { useInventoryReport } from '@/hooks/useReports';
import { useWarehouses } from '@/hooks/useInventory';
import { formatCurrency } from '@/lib/utils';
import { useAppStore } from '@/store/useStore';

export default function InventoryReportPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { currency } = useAppStore();
  const { data } = useInventoryReport();
  const { warehouses } = useWarehouses();

  const [warehouseId, setWarehouseId] = useState('all');

  const filteredItems = useMemo(() => {
    if (!warehouseId || warehouseId === 'all') return data.items;
    return data.items.filter((i) => i.warehouseId === warehouseId);
  }, [data.items, warehouseId]);

  const summary = useMemo(() => {
    const totalValue = filteredItems.reduce((s, i) => s + i.totalValue, 0);
    const totalQuantity = filteredItems.reduce((s, i) => s + i.quantity, 0);
    const zeroStockItems = filteredItems.filter((i) => i.quantity === 0).length;
    return { totalValue, totalQuantity, zeroStockItems };
  }, [filteredItems]);

  // Group by warehouse for summary view
  const warehouseSummary = useMemo(() => {
    const map = new Map<string, { name: string; nameAr: string; quantity: number; value: number; items: number }>();
    filteredItems.forEach((item) => {
      const existing = map.get(item.warehouseId) || {
        name: item.warehouseName,
        nameAr: item.warehouseNameAr,
        quantity: 0,
        value: 0,
        items: 0,
      };
      existing.quantity += item.quantity;
      existing.value += item.totalValue;
      existing.items += 1;
      map.set(item.warehouseId, existing);
    });
    return Array.from(map.entries()).map(([id, data]) => ({ id, ...data }));
  }, [filteredItems]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Package className="w-8 h-8 text-amber-600" />
          {t('reports.types.inventory.title')}
        </h1>
        <p className="text-muted-foreground mt-1">{t('reports.types.inventory.description')}</p>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <WarehouseSelector
              warehouses={warehouses}
              value={warehouseId}
              onValueChange={setWarehouseId}
              className="w-full sm:w-[280px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{t('reports.totalItems')}</p>
            <p className="text-2xl font-bold mt-1">{filteredItems.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{t('reports.totalQuantity')}</p>
            <p className="text-2xl font-bold mt-1">{summary.totalQuantity.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{t('reports.totalValue')}</p>
            <p className="text-2xl font-bold mt-1">{formatCurrency(summary.totalValue, currency)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-muted-foreground">{t('reports.zeroStockItems')}</p>
            <p className="text-2xl font-bold mt-1 text-red-600">{summary.zeroStockItems}</p>
          </CardContent>
        </Card>
      </div>

      {/* Warehouse Summary */}
      <Card>
        <CardHeader>
          <CardTitle>{t('reports.warehouseSummary')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('reports.warehouse')}</TableHead>
                <TableHead className="text-end">{t('reports.itemCount')}</TableHead>
                <TableHead className="text-end">{t('reports.totalQuantity')}</TableHead>
                <TableHead className="text-end">{t('reports.totalValue')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {warehouseSummary.map((wh) => (
                <TableRow key={wh.id}>
                  <TableCell className="font-medium">
                    {locale === 'ar' ? wh.nameAr : wh.name}
                  </TableCell>
                  <TableCell className="text-end">{wh.items}</TableCell>
                  <TableCell className="text-end">{wh.quantity.toLocaleString()}</TableCell>
                  <TableCell className="text-end">
                    {formatCurrency(wh.value, currency)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detailed Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>{t('reports.inventoryDetail')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
                <TableHead>{t('reports.product')}</TableHead>
                <TableHead>{t('reports.warehouse')}</TableHead>
                <TableHead className="text-end">{t('reports.quantity')}</TableHead>
                <TableHead className="text-end">{t('reports.unitCost')}</TableHead>
                <TableHead className="text-end">{t('reports.totalValue')}</TableHead>
                <TableHead>{t('inventory.status.label')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => {
                const stockStatus = item.quantity === 0
                  ? 'out_of_stock'
                  : item.quantity < 20
                  ? 'low'
                  : 'normal';
                return (
                  <TableRow key={`${item.productId}-${item.warehouseId}`}>
                    <TableCell className="font-mono text-xs">{item.productSku}</TableCell>
                    <TableCell className="font-medium">
                      {locale === 'ar' ? item.productNameAr : item.productName}
                    </TableCell>
                    <TableCell className="text-sm">
                      {locale === 'ar' ? item.warehouseNameAr : item.warehouseName}
                    </TableCell>
                    <TableCell className="text-end">{item.quantity.toLocaleString()}</TableCell>
                    <TableCell className="text-end">
                      {formatCurrency(item.unitCost, currency)}
                    </TableCell>
                    <TableCell className="text-end font-medium">
                      {formatCurrency(item.totalValue, currency)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          stockStatus === 'out_of_stock'
                            ? 'destructive'
                            : stockStatus === 'low'
                            ? 'warning'
                            : 'success'
                        }
                      >
                        {t(`inventory.status.${stockStatus}`)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
