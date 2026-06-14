'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
import { SlidersHorizontal, Plus, X } from 'lucide-react';
import { WarehouseSelector } from '@/components/inventory/WarehouseSelector';
import { useStockMovements, useWarehouses, useStock } from '@/hooks/useInventory';

interface AdjustmentItem {
  productId: string;
  productName: string;
  systemQuantity: number;
  countedQuantity: number;
  reason: string;
}

export default function InventoryAdjustmentPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { warehouses } = useWarehouses();
  const { stockList } = useStock();
  const { movements, adjust } = useStockMovements();

  const [warehouseId, setWarehouseId] = useState('');
  const [adjustmentType, setAdjustmentType] = useState<string>('stock_opname');
  const [adjustmentItems, setAdjustmentItems] = useState<AdjustmentItem[]>([
    { productId: '', productName: '', systemQuantity: 0, countedQuantity: 0, reason: '' },
  ]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const adjustmentMovements = movements.filter((m) => m.type === 'adjustment');

  const getProductName = (product: { name: string; nameAr: string }) => {
    return locale === 'ar' ? product.nameAr : product.name;
  };

  const availableProducts = stockList.filter(
    (s) => !warehouseId || s.warehouse.id === warehouseId
  );

  const handleAddItem = () => {
    setAdjustmentItems([
      ...adjustmentItems,
      { productId: '', productName: '', systemQuantity: 0, countedQuantity: 0, reason: '' },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (adjustmentItems.length <= 1) return;
    setAdjustmentItems(adjustmentItems.filter((_, i) => i !== index));
  };

  const handleItemProductChange = (index: number, productId: string) => {
    const newItems = [...adjustmentItems];
    const stock = stockList.find((s) => s.product.id === productId);
    newItems[index] = {
      productId,
      productName: stock ? getProductName(stock.product) : '',
      systemQuantity: stock?.quantity ?? 0,
      countedQuantity: stock?.quantity ?? 0,
      reason: newItems[index].reason,
    };
    setAdjustmentItems(newItems);
  };

  const handleItemFieldChange = (
    index: number,
    field: 'countedQuantity' | 'reason',
    value: string | number
  ) => {
    const newItems = [...adjustmentItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setAdjustmentItems(newItems);
  };

  const getDifference = (item: AdjustmentItem) => {
    return item.countedQuantity - item.systemQuantity;
  };

  const handleSubmit = async () => {
    if (!warehouseId || adjustmentItems.some((i) => !i.productId)) {
      return;
    }
    setIsSubmitting(true);
    try {
      await adjust({
        warehouseId,
        items: adjustmentItems.map((i) => ({
          productId: i.productId,
          countedQuantity: i.countedQuantity,
          systemQuantity: i.systemQuantity,
          reason: i.reason,
        })),
        notes,
        adjustmentType: adjustmentType as 'stock_opname' | 'correction' | 'damage' | 'expiry' | 'other',
      });
      // Reset
      setWarehouseId('');
      setAdjustmentItems([
        { productId: '', productName: '', systemQuantity: 0, countedQuantity: 0, reason: '' },
      ]);
      setNotes('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <SlidersHorizontal className="w-8 h-8" />
          {t('inventory.adjustment')}
        </h1>
        <p className="text-muted-foreground mt-1">{t('inventory.adjustmentDesc')}</p>
      </div>

      {/* Adjustment Form */}
      <Card>
        <CardHeader>
          <CardTitle>{t('inventory.newAdjustment')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('inventory.warehouse')}</Label>
              <WarehouseSelector
                warehouses={warehouses}
                value={warehouseId}
                onValueChange={setWarehouseId}
                includeAll={false}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('inventory.adjustmentType')}</Label>
              <Select value={adjustmentType} onValueChange={setAdjustmentType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stock_opname">{t('inventory.adjustmentTypes.stock_opname')}</SelectItem>
                  <SelectItem value="correction">{t('inventory.adjustmentTypes.correction')}</SelectItem>
                  <SelectItem value="damage">{t('inventory.adjustmentTypes.damage')}</SelectItem>
                  <SelectItem value="expiry">{t('inventory.adjustmentTypes.expiry')}</SelectItem>
                  <SelectItem value="other">{t('inventory.adjustmentTypes.other')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Adjustment Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>{t('inventory.adjustmentItems')}</Label>
              <Button variant="outline" size="sm" onClick={handleAddItem}>
                <Plus className="h-4 w-4 me-1" />
                {t('common.add')}
              </Button>
            </div>

            {adjustmentItems.map((item, index) => {
              const diff = getDifference(item);
              return (
                <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-end p-3 rounded-lg border bg-muted/30">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">{t('inventory.product')}</Label>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={item.productId}
                      onChange={(e) => handleItemProductChange(index, e.target.value)}
                    >
                      <option value="">{t('inventory.selectProduct')}</option>
                      {availableProducts.map((s) => (
                        <option key={s.product.id} value={s.product.id}>
                          {s.product.sku} - {getProductName(s.product)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">{t('inventory.systemQty')}</Label>
                    <Input
                      type="number"
                      value={item.systemQuantity}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">{t('inventory.actualQty')}</Label>
                    <Input
                      type="number"
                      min={0}
                      value={item.countedQuantity || ''}
                      onChange={(e) =>
                        handleItemFieldChange(index, 'countedQuantity', parseInt(e.target.value) || 0)
                      }
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">{t('inventory.difference')}</Label>
                    <div
                      className={`h-10 flex items-center px-3 rounded-md border text-sm font-medium ${
                        diff > 0
                          ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
                          : diff < 0
                          ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                          : 'bg-muted text-muted-foreground'
                      }`}
                    >
                      {diff > 0 ? '+' : ''}{diff}
                    </div>
                  </div>
                  <div className="flex gap-2 items-end">
                    <div className="flex-1 space-y-1">
                      <Label className="text-xs text-muted-foreground">{t('inventory.reason')}</Label>
                      <Input
                        value={item.reason}
                        onChange={(e) =>
                          handleItemFieldChange(index, 'reason', e.target.value)
                        }
                        placeholder={t('inventory.reasonPlaceholder')}
                      />
                    </div>
                    {adjustmentItems.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveItem(index)}
                        className="h-10 w-10 text-destructive shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-2">
            <Label>{t('inventory.notes')}</Label>
            <Input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('inventory.notesPlaceholder')}
            />
          </div>

          <div className="flex justify-end">
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? t('common.loading') : t('common.submit')}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Adjustment Records */}
      <Card>
        <CardHeader>
          <CardTitle>{t('inventory.adjustmentRecords')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('inventory.refNumber')}</TableHead>
                <TableHead>{t('inventory.product')}</TableHead>
                <TableHead>{t('inventory.warehouse')}</TableHead>
                <TableHead className="text-end">{t('inventory.systemQty')}</TableHead>
                <TableHead className="text-end">{t('inventory.actualQty')}</TableHead>
                <TableHead className="text-end">{t('inventory.difference')}</TableHead>
                <TableHead>{t('inventory.notes')}</TableHead>
                <TableHead>{t('inventory.date')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {adjustmentMovements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                    {t('common.noData')}
                  </TableCell>
                </TableRow>
              ) : (
                adjustmentMovements.map((movement) => {
                  const diff = movement.quantityAfter - movement.quantityBefore;
                  return (
                    <TableRow key={movement.id}>
                      <TableCell className="font-mono text-xs">
                        {movement.referenceNumber || '-'}
                      </TableCell>
                      <TableCell>{getProductName(movement.product)}</TableCell>
                      <TableCell className="text-xs">
                        {locale === 'ar' ? (movement.warehouse as { nameAr?: string }).nameAr || movement.warehouse.name : movement.warehouse.name}
                      </TableCell>
                      <TableCell className="text-end">{movement.quantityBefore}</TableCell>
                      <TableCell className="text-end">{movement.quantityAfter}</TableCell>
                      <TableCell className="text-end">
                        <span
                          className={
                            diff > 0
                              ? 'text-green-600'
                              : diff < 0
                              ? 'text-red-600'
                              : ''
                          }
                        >
                          {diff > 0 ? '+' : ''}{diff}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground text-xs max-w-[200px] truncate">
                        {movement.notes || '-'}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(movement.createdAt).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
