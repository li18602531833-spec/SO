'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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
import { Package, Search, AlertTriangle, Filter } from 'lucide-react';
import { StockStatusBadge } from '@/components/inventory/StockStatusBadge';
import { WarehouseSelector } from '@/components/inventory/WarehouseSelector';
import { useStock, useWarehouses } from '@/hooks/useInventory';
import { formatCurrency } from '@/lib/utils';
import { useAppStore } from '@/store/useStore';
import Link from 'next/link';

export default function InventoryPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { currency } = useAppStore();
  const { stockList } = useStock();
  const { warehouses } = useWarehouses();

  const [search, setSearch] = useState('');
  const [warehouseFilter, setWarehouseFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const filteredStock = useMemo(() => {
    let result = [...stockList];

    if (warehouseFilter && warehouseFilter !== 'all') {
      result = result.filter((s) => s.warehouse.id === warehouseFilter);
    }

    if (statusFilter && statusFilter !== 'all') {
      result = result.filter((s) => s.status === statusFilter);
    }

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) =>
          s.product.name.toLowerCase().includes(q) ||
          s.product.sku.toLowerCase().includes(q) ||
          s.product.nameAr.includes(q)
      );
    }

    return result;
  }, [stockList, warehouseFilter, statusFilter, search]);

  const stats = useMemo(() => {
    const total = stockList.length;
    const normal = stockList.filter((s) => s.status === 'normal').length;
    const low = stockList.filter((s) => s.status === 'low').length;
    const outOfStock = stockList.filter((s) => s.status === 'out_of_stock').length;
    const totalValue = stockList.reduce((sum, s) => sum + s.totalValue, 0);
    return { total, normal, low, outOfStock, totalValue };
  }, [stockList]);

  const getProductName = (product: { name: string; nameAr: string }) => {
    return locale === 'ar' ? product.nameAr : product.name;
  };

  const getWarehouseName = (warehouse: { name: string; nameAr: string }) => {
    return locale === 'ar' ? warehouse.nameAr : warehouse.name;
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{t('inventory.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('inventory.description')}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/${locale}/dashboard/inventory/transfer`}>
            <Button variant="outline" size="sm">
              {t('inventory.transfer')}
            </Button>
          </Link>
          <Link href={`/${locale}/dashboard/inventory/adjustment`}>
            <Button variant="outline" size="sm">
              {t('inventory.adjustment')}
            </Button>
          </Link>
          <Link href={`/${locale}/dashboard/inventory/warehouses`}>
            <Button variant="outline" size="sm">
              {t('inventory.warehouses')}
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('inventory.totalItems')}
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {t('inventory.totalValue')}: {formatCurrency(stats.totalValue, currency)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('inventory.status.normal')}
            </CardTitle>
            <div className="h-4 w-4 rounded-full bg-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.normal}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('inventory.status.low')}
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{stats.low}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t('inventory.status.out_of_stock')}
            </CardTitle>
            <div className="h-4 w-4 rounded-full bg-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.outOfStock}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t('inventory.searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="ps-9"
              />
            </div>
            <WarehouseSelector
              warehouses={warehouses}
              value={warehouseFilter}
              onValueChange={setWarehouseFilter}
              className="w-full sm:w-[220px]"
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <Filter className="h-4 w-4 me-2" />
                <SelectValue placeholder={t('inventory.filterByStatus')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('inventory.allStatuses')}</SelectItem>
                <SelectItem value="normal">{t('inventory.status.normal')}</SelectItem>
                <SelectItem value="low">{t('inventory.status.low')}</SelectItem>
                <SelectItem value="out_of_stock">{t('inventory.status.out_of_stock')}</SelectItem>
                <SelectItem value="overstock">{t('inventory.status.overstock')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Stock Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('inventory.product')}</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>{t('inventory.warehouse')}</TableHead>
                <TableHead className="text-end">{t('inventory.quantity')}</TableHead>
                <TableHead className="text-end">{t('inventory.reserved')}</TableHead>
                <TableHead className="text-end">{t('inventory.available')}</TableHead>
                <TableHead className="text-end">{t('inventory.costPrice')}</TableHead>
                <TableHead>{t('inventory.status.label')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStock.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {t('common.noData')}
                  </TableCell>
                </TableRow>
              ) : (
                filteredStock.map((stock) => (
                  <TableRow key={stock.id}>
                    <TableCell className="font-medium">
                      {getProductName(stock.product)}
                    </TableCell>
                    <TableCell className="text-muted-foreground font-mono text-xs">
                      {stock.product.sku}
                    </TableCell>
                    <TableCell>{getWarehouseName(stock.warehouse)}</TableCell>
                    <TableCell className="text-end">{stock.quantity}</TableCell>
                    <TableCell className="text-end text-amber-600">
                      {stock.reservedQuantity}
                    </TableCell>
                    <TableCell className="text-end font-medium">
                      {stock.availableQuantity}
                    </TableCell>
                    <TableCell className="text-end">
                      {formatCurrency(stock.averageCost, currency)}
                    </TableCell>
                    <TableCell>
                      <StockStatusBadge status={stock.status} />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
