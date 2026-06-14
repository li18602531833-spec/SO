/**
 * PurchaseOrderForm Component
 * Reusable form for creating/editing purchase orders
 */

'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useAppStore } from '@/store/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DualCurrencyDisplay } from './DualCurrencyDisplay';
import { Plus, Trash2, RefreshCw } from 'lucide-react';
import type {
  PurchaseOrderCreateDTO,
  PurchaseOrderItemCreateDTO,
  Product,
  Supplier,
  Warehouse,
  Money,
  CurrencyCode,
} from '../../../../shared/types/api';
import { formatCurrency } from '@/lib/utils';

interface FormItem {
  productId: string;
  product?: Product;
  quantity: number;
  unitCost: number;
  secondaryUnitCost: number;
  discountPercent: number;
  vatRate: number;
  subtotal: number;
  secondarySubtotal: number;
}

interface PurchaseOrderFormProps {
  suppliers: Supplier[];
  warehouses: Warehouse[];
  products: Product[];
  exchangeRate: number;
  onExchangeRateRefresh?: () => void;
  onSubmit: (data: PurchaseOrderCreateDTO, saveAsDraft: boolean) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
  initialData?: {
    supplierId?: string;
    warehouseId?: string;
    baseCurrency?: CurrencyCode;
    secondaryCurrency?: CurrencyCode;
    notes?: string;
    expectedDeliveryDate?: string;
    items?: FormItem[];
  };
}

const EMPTY_ITEM: FormItem = {
  productId: '',
  quantity: 1,
  unitCost: 0,
  secondaryUnitCost: 0,
  discountPercent: 0,
  vatRate: 5,
  subtotal: 0,
  secondarySubtotal: 0,
};

export function PurchaseOrderForm({
  suppliers,
  warehouses,
  products,
  exchangeRate,
  onExchangeRateRefresh,
  onSubmit,
  onCancel,
  isSubmitting = false,
  initialData,
}: PurchaseOrderFormProps) {
  const t = useTranslations('purchases');
  const { currency } = useAppStore();

  const [supplierId, setSupplierId] = useState(initialData?.supplierId || '');
  const [warehouseId, setWarehouseId] = useState(initialData?.warehouseId || '');
  const [baseCurrency, setBaseCurrency] = useState<CurrencyCode>(
    initialData?.baseCurrency || 'AED'
  );
  const [secondaryCurrency, setSecondaryCurrency] = useState<CurrencyCode>(
    initialData?.secondaryCurrency || 'CNY'
  );
  const [customExchangeRate, setCustomExchangeRate] = useState(exchangeRate);
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(
    initialData?.expectedDeliveryDate || ''
  );
  const [discountPercent, setDiscountPercent] = useState(0);
  const [items, setItems] = useState<FormItem[]>(initialData?.items || [{ ...EMPTY_ITEM }]);

  const effectiveRate = customExchangeRate || exchangeRate;

  // Auto-calculate secondary cost when unitCost or exchange rate changes
  const updateItem = useCallback(
    (index: number, field: keyof FormItem, value: string | number) => {
      setItems((prev) => {
        const updated = [...prev];
        const item = { ...updated[index], [field]: value };

        if (field === 'unitCost') {
          item.secondaryUnitCost = Number(value) * effectiveRate;
        }
        if (field === 'secondaryUnitCost') {
          // Allow manual override
        }
        if (field === 'productId') {
          const product = products.find((p) => p.id === value);
          item.product = product;
          if (product) {
            item.unitCost = product.costPrice.amount;
            item.secondaryUnitCost = product.costPrice.amount * effectiveRate;
          }
        }

        // Recalculate subtotal
        const discountMultiplier = (100 - (item.discountPercent || 0)) / 100;
        item.subtotal = item.quantity * item.unitCost * discountMultiplier;
        item.secondarySubtotal = item.quantity * item.secondaryUnitCost * discountMultiplier;

        updated[index] = item;
        return updated;
      });
    },
    [effectiveRate, products]
  );

  const addItem = useCallback(() => {
    setItems((prev) => [...prev, { ...EMPTY_ITEM }]);
  }, []);

  const removeItem = useCallback(
    (index: number) => {
      setItems((prev) => {
        if (prev.length <= 1) return prev;
        return prev.filter((_, i) => i !== index);
      });
    },
    []
  );

  // Calculate totals
  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const secondarySubtotal = items.reduce((sum, item) => sum + item.secondarySubtotal, 0);
    const discountAmount = subtotal * (discountPercent / 100);
    const secondaryDiscountAmount = secondarySubtotal * (discountPercent / 100);
    const afterDiscount = subtotal - discountAmount;
    const secondaryAfterDiscount = secondarySubtotal - secondaryDiscountAmount;
    const vatRate = 5; // Default UAE VAT
    const vatAmount = afterDiscount * (vatRate / 100);
    const secondaryVatAmount = secondaryAfterDiscount * (vatRate / 100);
    const total = afterDiscount + vatAmount;
    const secondaryTotal = secondaryAfterDiscount + secondaryVatAmount;

    return {
      subtotal,
      secondarySubtotal,
      discountAmount,
      secondaryDiscountAmount,
      vatAmount,
      secondaryVatAmount,
      total,
      secondaryTotal,
      vatRate,
    };
  }, [items, discountPercent]);

  const handleSubmit = (saveAsDraft: boolean) => {
    const dto: PurchaseOrderCreateDTO = {
      supplierId,
      warehouseId,
      expectedDeliveryDate: expectedDeliveryDate || undefined,
      notes: notes || undefined,
      baseCurrency,
      secondaryCurrency,
      vatRate: totals.vatRate as 5,
      discountPercent: discountPercent || undefined,
      items: items
        .filter((item) => item.productId)
        .map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          unitCost: { amount: item.unitCost, currency: baseCurrency },
          secondaryUnitCost: { amount: item.secondaryUnitCost, currency: secondaryCurrency },
          discountPercent: item.discountPercent || undefined,
          vatRate: item.vatRate as 5,
        })),
    };

    onSubmit(dto, saveAsDraft);
  };

  const isValid = supplierId && warehouseId && items.some((item) => item.productId && item.quantity > 0);

  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <Card>
        <CardHeader>
          <CardTitle>{t('form.basicInfo')}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {/* Supplier */}
          <div className="space-y-2">
            <Label>{t('form.supplier')} *</Label>
            <Select value={supplierId} onValueChange={setSupplierId}>
              <SelectTrigger>
                <SelectValue placeholder={t('form.selectSupplier')} />
              </SelectTrigger>
              <SelectContent>
                {suppliers.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Warehouse */}
          <div className="space-y-2">
            <Label>{t('form.warehouse')} *</Label>
            <Select value={warehouseId} onValueChange={setWarehouseId}>
              <SelectTrigger>
                <SelectValue placeholder={t('form.selectWarehouse')} />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map((w) => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Expected Delivery Date */}
          <div className="space-y-2">
            <Label>{t('form.expectedDeliveryDate')}</Label>
            <Input
              type="date"
              value={expectedDeliveryDate}
              onChange={(e) => setExpectedDeliveryDate(e.target.value)}
            />
          </div>

          {/* Base Currency */}
          <div className="space-y-2">
            <Label>{t('form.baseCurrency')}</Label>
            <Select value={baseCurrency} onValueChange={(v) => setBaseCurrency(v as CurrencyCode)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="AED">AED - {t('currency.AED')}</SelectItem>
                <SelectItem value="CNY">CNY - {t('currency.CNY')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Secondary Currency */}
          <div className="space-y-2">
            <Label>{t('form.secondaryCurrency')}</Label>
            <Select
              value={secondaryCurrency}
              onValueChange={(v) => setSecondaryCurrency(v as CurrencyCode)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CNY">CNY - {t('currency.CNY')}</SelectItem>
                <SelectItem value="AED">AED - {t('currency.AED')}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Exchange Rate */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              {t('form.exchangeRate')}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-5 w-5"
                onClick={onExchangeRateRefresh}
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
            </Label>
            <Input
              type="number"
              step="0.01"
              value={customExchangeRate}
              onChange={(e) => setCustomExchangeRate(Number(e.target.value))}
            />
            <p className="text-xs text-muted-foreground">
              1 {baseCurrency} = {effectiveRate} {secondaryCurrency}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Line Items */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t('form.items')}</CardTitle>
          <Button type="button" variant="outline" size="sm" onClick={addItem}>
            <Plus className="w-4 h-4 me-1" />
            {t('form.addItem')}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Header for desktop */}
            <div className="hidden lg:grid lg:grid-cols-12 gap-2 text-sm font-medium text-muted-foreground px-1">
              <div className="col-span-3">{t('form.product')}</div>
              <div className="col-span-1">{t('form.quantity')}</div>
              <div className="col-span-2">{t('form.unitCost')} ({baseCurrency})</div>
              <div className="col-span-2">{t('form.unitCost')} ({secondaryCurrency})</div>
              <div className="col-span-1">{t('form.discount')}%</div>
              <div className="col-span-2">{t('form.subtotal')}</div>
              <div className="col-span-1"></div>
            </div>

            {items.map((item, index) => (
              <div
                key={index}
                className="grid gap-2 lg:grid-cols-12 border rounded-lg p-3 items-center"
              >
                {/* Product Select */}
                <div className="lg:col-span-3">
                  <Label className="lg:hidden text-xs">{t('form.product')}</Label>
                  <Select
                    value={item.productId}
                    onValueChange={(v) => updateItem(index, 'productId', v)}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('form.selectProduct')} />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                          {p.sku} - {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Quantity */}
                <div className="lg:col-span-1">
                  <Label className="lg:hidden text-xs">{t('form.quantity')}</Label>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                  />
                </div>

                {/* Unit Cost (Base) */}
                <div className="lg:col-span-2">
                  <Label className="lg:hidden text-xs">{t('form.unitCost')} ({baseCurrency})</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={item.unitCost}
                    onChange={(e) => updateItem(index, 'unitCost', Number(e.target.value))}
                  />
                </div>

                {/* Unit Cost (Secondary) */}
                <div className="lg:col-span-2">
                  <Label className="lg:hidden text-xs">{t('form.unitCost')} ({secondaryCurrency})</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={Number(item.secondaryUnitCost.toFixed(2))}
                    onChange={(e) =>
                      updateItem(index, 'secondaryUnitCost', Number(e.target.value))
                    }
                  />
                </div>

                {/* Discount % */}
                <div className="lg:col-span-1">
                  <Label className="lg:hidden text-xs">{t('form.discount')}%</Label>
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    value={item.discountPercent}
                    onChange={(e) =>
                      updateItem(index, 'discountPercent', Number(e.target.value))
                    }
                  />
                </div>

                {/* Subtotal */}
                <div className="lg:col-span-2">
                  <Label className="lg:hidden text-xs">{t('form.subtotal')}</Label>
                  <DualCurrencyDisplay
                    primary={{ amount: item.subtotal, currency: baseCurrency }}
                    secondary={{ amount: item.secondarySubtotal, currency: secondaryCurrency }}
                    size="sm"
                  />
                </div>

                {/* Remove */}
                <div className="lg:col-span-1 flex justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => removeItem(index)}
                    disabled={items.length <= 1}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Totals & Notes */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Notes */}
        <Card>
          <CardHeader>
            <CardTitle>{t('form.notes')}</CardTitle>
          </CardHeader>
          <CardContent>
            <textarea
              className="w-full min-h-[100px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder={t('form.notesPlaceholder')}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </CardContent>
        </Card>

        {/* Totals */}
        <Card>
          <CardHeader>
            <CardTitle>{t('form.summary')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t('form.subtotal')}</span>
              <DualCurrencyDisplay
                primary={{ amount: totals.subtotal, currency: baseCurrency }}
                secondary={{ amount: totals.secondarySubtotal, currency: secondaryCurrency }}
                size="sm"
              />
            </div>
            <div className="flex justify-between text-sm items-center gap-2">
              <span className="text-muted-foreground">{t('form.orderDiscount')}%</span>
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(Number(e.target.value))}
                  className="w-20 h-8 text-sm"
                />
                <DualCurrencyDisplay
                  primary={{ amount: totals.discountAmount, currency: baseCurrency }}
                  secondary={{
                    amount: totals.secondaryDiscountAmount,
                    currency: secondaryCurrency,
                  }}
                  size="sm"
                />
              </div>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                {t('form.vat')} ({totals.vatRate}%)
              </span>
              <DualCurrencyDisplay
                primary={{ amount: totals.vatAmount, currency: baseCurrency }}
                secondary={{ amount: totals.secondaryVatAmount, currency: secondaryCurrency }}
                size="sm"
              />
            </div>
            <hr />
            <div className="flex justify-between font-bold">
              <span>{t('form.total')}</span>
              <DualCurrencyDisplay
                primary={{ amount: totals.total, currency: baseCurrency }}
                secondary={{ amount: totals.secondaryTotal, currency: secondaryCurrency }}
                size="lg"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t('form.cancel')}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => handleSubmit(true)}
          disabled={!isValid || isSubmitting}
        >
          {t('form.saveDraft')}
        </Button>
        <Button
          type="button"
          onClick={() => handleSubmit(false)}
          disabled={!isValid || isSubmitting}
        >
          {isSubmitting ? t('form.submitting') : t('form.submit')}
        </Button>
      </div>
    </div>
  );
}
