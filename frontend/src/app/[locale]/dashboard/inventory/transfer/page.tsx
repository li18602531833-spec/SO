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
import { ArrowRightLeft, Plus, X } from 'lucide-react';
import { WarehouseSelector } from '@/components/inventory/WarehouseSelector';
import { useStockMovements, useWarehouses, useStock } from '@/hooks/useInventory';

interface TransferItem {
  productId: string;
  productName: string;
  quantity: number;
}

export default function InventoryTransferPage() {
  const t = useTranslations();
  const locale = useLocale();
  const { warehouses } = useWarehouses();
  const { stockList } = useStock();
  const { movements, transfer } = useStockMovements();

  const [fromWarehouseId, setFromWarehouseId] = useState('');
  const [toWarehouseId, setToWarehouseId] = useState('');
  const [items, setItems] = useState<TransferItem[]>([
    { productId: '', productName: '', quantity: 0 },
  ]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const transferMovements = movements.filter((m) => m.type === 'transfer');

  const getProductName = (product: { name: string; nameAr: string }) => {
    return locale === 'ar' ? product.nameAr : product.name;
  };

  const getWarehouseName = (warehouse: { name: string; nameAr: string }) => {
    return locale === 'ar' ? warehouse.nameAr : warehouse.name;
  };

  const availableProducts = stockList.filter(
    (s) => !fromWarehouseId || s.warehouse.id === fromWarehouseId
  );

  const handleAddItem = () => {
    setItems([...items, { productId: '', productName: '', quantity: 0 }]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: 'productId' | 'quantity', value: string | number) => {
    const newItems = [...items];
    if (field === 'productId') {
      const product = stockList.find((s) => s.product.id === value)?.product;
      newItems[index] = {
        productId: value as string,
        productName: product ? getProductName(product) : '',
        quantity: newItems[index].quantity,
      };
    } else {
      newItems[index] = { ...newItems[index], quantity: value as number };
    }
    setItems(newItems);
  };

  const handleSubmit = async () => {
    if (!fromWarehouseId || !toWarehouseId || items.some((i) => !i.productId || i.quantity <= 0)) {
      return;
    }
    setIsSubmitting(true);
    try {
      await transfer({
        fromWarehouseId,
        toWarehouseId,
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
        notes,
      });
      // Reset form
      setFromWarehouseId('');
      setToWarehouseId('');
      setItems([{ productId: '', productName: '', quantity: 0 }]);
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
          <ArrowRightLeft className="w-8 h-8" />
          {t('inventory.transfer')}
        </h1>
        <p className="text-muted-foreground mt-1">{t('inventory.transferDesc')}</p>
      </div>

      {/* Transfer Form */}
      <Card>
        <CardHeader>
          <CardTitle>{t('inventory.newTransfer')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>{t('inventory.fromWarehouse')}</Label>
              <WarehouseSelector
                warehouses={warehouses}
                value={fromWarehouseId}
                onValueChange={setFromWarehouseId}
                includeAll={false}
              />
            </div>
            <div className="space-y-2">
              <Label>{t('inventory.toWarehouse')}</Label>
              <WarehouseSelector
                warehouses={warehouses}
                value={toWarehouseId}
                onValueChange={setToWarehouseId}
                includeAll={false}
              />
            </div>
          </div>

          {/* Transfer Items */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>{t('inventory.transferItems')}</Label>
              <Button variant="outline" size="sm" onClick={handleAddItem}>
                <Plus className="h-4 w-4 me-1" />
                {t('common.add')}
              </Button>
            </div>
            {items.map((item, index) => (
              <div key={index} className="flex gap-2 items-end">
                <div className="flex-1">
                  <Label className="text-xs text-muted-foreground">{t('inventory.product')}</Label>
                  <select
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={item.productId}
                    onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                  >
                    <option value="">{t('inventory.selectProduct')}</option>
                    {availableProducts.map((s) => (
                      <option key={s.product.id} value={s.product.id}>
                        {s.product.sku} - {getProductName(s.product)} ({t('inventory.available')}: {s.availableQuantity})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="w-28">
                  <Label className="text-xs text-muted-foreground">{t('inventory.quantity')}</Label>
                  <Input
                    type="number"
                    min={1}
                    value={item.quantity || ''}
                    onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                  />
                </div>
                {items.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveItem(index)}
                    className="h-10 w-10 text-destructive"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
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

      {/* Transfer Records */}
      <Card>
        <CardHeader>
          <CardTitle>{t('inventory.transferRecords')}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('inventory.refNumber')}</TableHead>
                <TableHead>{t('inventory.product')}</TableHead>
                <TableHead>{t('inventory.fromWarehouse')}</TableHead>
                <TableHead>{t('inventory.toWarehouse')}</TableHead>
                <TableHead className="text-end">{t('inventory.quantity')}</TableHead>
                <TableHead>{t('inventory.notes')}</TableHead>
                <TableHead>{t('inventory.date')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transferMovements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {t('common.noData')}
                  </TableCell>
                </TableRow>
              ) : (
                transferMovements.map((movement) => (
                  <TableRow key={movement.id}>
                    <TableCell className="font-mono text-xs">
                      {movement.referenceNumber || '-'}
                    </TableCell>
                    <TableCell>{getProductName(movement.product)}</TableCell>
                    <TableCell>{getWarehouseName(movement.warehouse)}</TableCell>
                    <TableCell>
                      {movement.toWarehouse ? getWarehouseName(movement.toWarehouse) : '-'}
                    </TableCell>
                    <TableCell className="text-end">{movement.quantity}</TableCell>
                    <TableCell className="text-muted-foreground text-xs max-w-[200px] truncate">
                      {movement.notes || '-'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(movement.createdAt).toLocaleDateString()}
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
