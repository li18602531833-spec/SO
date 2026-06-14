'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Trash2, Plus, Search } from 'lucide-react';
import type {
  SalesOrderItemCreateDTO,
  CurrencyCode,
  Product,
  Customer,
  Warehouse,
  MoneyDTO,
} from '../../../../shared/types/api';
import { formatCurrency } from '@/lib/utils';
import { VatBadge } from './VatBadge';

// ============================================================================
// Types
// ============================================================================

type VatRegion = 'UAE' | 'SAUDI' | 'exempt' | 'zero';

interface FormLineItem {
  tempId: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: MoneyDTO;
  discountPercent: number;
  vatRate: number;
}

interface SalesOrderFormProps {
  customers: Customer[];
  warehouses: Warehouse[];
  products: Product[];
  onSubmit: (data: {
    customerId: string;
    warehouseId: string;
    baseCurrency: CurrencyCode;
    secondaryCurrency?: CurrencyCode;
    vatRegion: VatRegion;
    vatRate: number;
    discountPercent: number;
    notes: string;
    items: SalesOrderItemCreateDTO[];
  }) => void;
  onSaveDraft: (data: any) => void;
  loading?: boolean;
}

// ============================================================================
// Component
// ============================================================================

export function SalesOrderForm({
  customers,
  warehouses,
  products,
  onSubmit,
  onSaveDraft,
  loading = false,
}: SalesOrderFormProps) {
  const t = useTranslations('sales');
  const tc = useTranslations('common');

  // Form state
  const [customerId, setCustomerId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [baseCurrency, setBaseCurrency] = useState<CurrencyCode>('AED');
  const [secondaryCurrency, setSecondaryCurrency] = useState<CurrencyCode>('CNY');
  const [vatRegion, setVatRegion] = useState<VatRegion>('UAE');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [notes, setNotes] = useState('');
  const [lineItems, setLineItems] = useState<FormLineItem[]>([]);
  const [productSearch, setProductSearch] = useState('');

  // Computed VAT rate from region
  const vatRate = useMemo(() => {
    switch (vatRegion) {
      case 'UAE': return 5;
      case 'SAUDI': return 15;
      case 'exempt': return 0;
      case 'zero': return 0;
      default: return 5;
    }
  }, [vatRegion]);

  // Filtered products
  const filteredProducts = useMemo(() => {
    if (!productSearch) return products;
    const q = productSearch.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.nameAr && p.nameAr.includes(q))
    );
  }, [products, productSearch]);

  // Add line item
  const addLineItem = useCallback(
    (product: Product) => {
      const existing = lineItems.find((li) => li.productId === product.id);
      if (existing) {
        setLineItems((prev) =>
          prev.map((li) =>
            li.productId === product.id
              ? { ...li, quantity: li.quantity + 1 }
              : li
          )
        );
        return;
      }
      const item: FormLineItem = {
        tempId: `temp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        productId: product.id,
        product,
        quantity: 1,
        unitPrice: { amount: product.sellingPrice.amount, currency: baseCurrency },
        discountPercent: 0,
        vatRate,
      };
      setLineItems((prev) => [...prev, item]);
    },
    [lineItems, baseCurrency, vatRate]
  );

  // Remove line item
  const removeLineItem = useCallback((tempId: string) => {
    setLineItems((prev) => prev.filter((li) => li.tempId !== tempId));
  }, []);

  // Update line item
  const updateLineItem = useCallback(
    (tempId: string, field: keyof FormLineItem, value: any) => {
      setLineItems((prev) =>
        prev.map((li) => {
          if (li.tempId !== tempId) return li;
          const updated = { ...li, [field]: value };
          // Auto-recalculate if relevant fields change
          if (field === 'unitPrice' || field === 'quantity' || field === 'discountPercent' || field === 'vatRate') {
            // VAT rate should track the order-level VAT region if not overridden
          }
          return updated;
        })
      );
    },
    []
  );

  // Calculations
  const calculations = useMemo(() => {
    let subtotal = 0;
    let totalVat = 0;

    const itemCalcs = lineItems.map((item) => {
      const lineSubtotal = item.quantity * item.unitPrice.amount;
      const discountAmt = lineSubtotal * (item.discountPercent / 100);
      const afterDiscount = lineSubtotal - discountAmt;
      const vatAmt = afterDiscount * (item.vatRate / 100);
      const lineTotal = afterDiscount + vatAmt;

      subtotal += afterDiscount;
      totalVat += vatAmt;

      return {
        tempId: item.tempId,
        lineSubtotal,
        discountAmt,
        vatAmt,
        lineTotal,
      };
    });

    const orderDiscount = subtotal * (discountPercent / 100);
    const afterOrderDiscount = subtotal - orderDiscount;
    // Recalculate VAT on discounted amount
    const vatOnDiscounted = totalVat * (1 - discountPercent / 100);
    const grandTotal = afterOrderDiscount + vatOnDiscounted;

    return {
      itemCalcs,
      subtotal,
      orderDiscount,
      afterOrderDiscount,
      totalVat: vatOnDiscounted,
      grandTotal,
    };
  }, [lineItems, discountPercent]);

  // Build submit data
  const buildSubmitData = useCallback(() => {
    const items: SalesOrderItemCreateDTO[] = lineItems.map((li) => ({
      productId: li.productId,
      quantity: li.quantity,
      unitPrice: li.unitPrice,
      discountPercent: li.discountPercent || undefined,
      vatRate: li.vatRate as any,
    }));

    return {
      customerId,
      warehouseId,
      baseCurrency,
      secondaryCurrency: secondaryCurrency !== baseCurrency ? secondaryCurrency : undefined,
      vatRegion,
      vatRate: vatRate as any,
      discountPercent: discountPercent || undefined,
      notes: notes || undefined,
      items,
    };
  }, [customerId, warehouseId, baseCurrency, secondaryCurrency, vatRegion, vatRate, discountPercent, notes, lineItems]);

  const handleSubmit = () => {
    onSubmit(buildSubmitData());
  };

  const handleSaveDraft = () => {
    onSaveDraft(buildSubmitData());
  };

  const isValid = customerId && warehouseId && lineItems.length > 0;

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Customer */}
        <div className="space-y-2">
          <Label>{t('form.customer')}</Label>
          <Select value={customerId} onValueChange={setCustomerId}>
            <SelectTrigger>
              <SelectValue placeholder={t('form.selectCustomer')} />
            </SelectTrigger>
            <SelectContent>
              {customers.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Warehouse */}
        <div className="space-y-2">
          <Label>{t('form.warehouse')}</Label>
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

        {/* Base Currency */}
        <div className="space-y-2">
          <Label>{t('form.baseCurrency')}</Label>
          <Select value={baseCurrency} onValueChange={(v) => setBaseCurrency(v as CurrencyCode)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="AED">AED - UAE Dirham</SelectItem>
              <SelectItem value="SAR">SAR - Saudi Riyal</SelectItem>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="CNY">CNY - Chinese Yuan</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Secondary Currency */}
        <div className="space-y-2">
          <Label>{t('form.secondaryCurrency')}</Label>
          <Select value={secondaryCurrency} onValueChange={(v) => setSecondaryCurrency(v as CurrencyCode)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CNY">CNY - Chinese Yuan</SelectItem>
              <SelectItem value="AED">AED - UAE Dirham</SelectItem>
              <SelectItem value="USD">USD - US Dollar</SelectItem>
              <SelectItem value="SAR">SAR - Saudi Riyal</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* VAT Region */}
      <div className="space-y-2">
        <Label>{t('form.vatRegion')}</Label>
        <div className="flex flex-wrap gap-3">
          {(['UAE', 'SAUDI', 'exempt', 'zero'] as VatRegion[]).map((region) => (
            <button
              key={region}
              type="button"
              className={`px-4 py-2 rounded-lg border text-sm font-medium transition-colors ${
                vatRegion === region
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-input bg-background hover:bg-accent'
              }`}
              onClick={() => {
                setVatRegion(region);
                // Update all line items with new VAT rate
                const newRate = region === 'UAE' ? 5 : region === 'SAUDI' ? 15 : 0;
                setLineItems((prev) =>
                  prev.map((li) => ({ ...li, vatRate: newRate }))
                );
              }}
            >
              <VatBadge region={region} rate={region === 'UAE' ? 5 : region === 'SAUDI' ? 15 : undefined} />
            </button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Product Search / Add */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">{t('form.addProducts')}</CardTitle>
          <div className="flex gap-2 mt-2">
            <div className="relative flex-1">
              <Search className="absolute start-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                className="ps-9"
                placeholder={t('form.searchProduct')}
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              {tc('noData')}
            </p>
          ) : (
            <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3 max-h-48 overflow-y-auto">
              {filteredProducts.slice(0, 12).map((product) => (
                <button
                  key={product.id}
                  type="button"
                  className="flex items-center gap-3 p-3 rounded-lg border hover:bg-accent transition-colors text-start"
                  onClick={() => addLineItem(product)}
                >
                  <Plus className="h-4 w-4 text-primary shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{product.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {product.sku} · {formatCurrency(product.sellingPrice.amount, product.sellingPrice.currency as 'CNY' | 'AED')}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Line Items Table */}
      {lineItems.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              {t('form.lineItems')} ({lineItems.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-start p-2 font-medium">{t('form.product')}</th>
                    <th className="text-center p-2 font-medium w-24">{t('form.qty')}</th>
                    <th className="text-end p-2 font-medium w-32">{t('form.unitPrice')}</th>
                    <th className="text-center p-2 font-medium w-24">{t('form.discountPct')}</th>
                    <th className="text-end p-2 font-medium w-24">{t('form.vatRate')}</th>
                    <th className="text-end p-2 font-medium w-28">{t('form.subtotal')}</th>
                    <th className="text-end p-2 font-medium w-28">{t('form.vatAmt')}</th>
                    <th className="text-end p-2 font-medium w-28">{t('form.lineTotal')}</th>
                    <th className="p-2 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {lineItems.map((item, idx) => {
                    const calc = calculations.itemCalcs[idx];
                    return (
                      <tr key={item.tempId} className="border-b">
                        <td className="p-2">
                          <p className="font-medium">{item.product?.name}</p>
                          <p className="text-xs text-muted-foreground">{item.product?.sku}</p>
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              updateLineItem(item.tempId, 'quantity', parseInt(e.target.value) || 1)
                            }
                            className="text-center h-8 w-20"
                          />
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            min={0}
                            step={0.01}
                            value={item.unitPrice.amount}
                            onChange={(e) =>
                              updateLineItem(item.tempId, 'unitPrice', {
                                ...item.unitPrice,
                                amount: parseFloat(e.target.value) || 0,
                              })
                            }
                            className="text-end h-8 w-28"
                          />
                        </td>
                        <td className="p-2">
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            value={item.discountPercent}
                            onChange={(e) =>
                              updateLineItem(item.tempId, 'discountPercent', parseFloat(e.target.value) || 0)
                            }
                            className="text-center h-8 w-20"
                          />
                        </td>
                        <td className="p-2 text-center">{item.vatRate}%</td>
                        <td className="p-2 text-end">
                          {formatCurrency(calc?.lineSubtotal ?? 0, baseCurrency)}
                        </td>
                        <td className="p-2 text-end">
                          {formatCurrency(calc?.vatAmt ?? 0, baseCurrency)}
                        </td>
                        <td className="p-2 text-end font-medium">
                          {formatCurrency(calc?.lineTotal ?? 0, baseCurrency)}
                        </td>
                        <td className="p-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => removeLineItem(item.tempId)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Summary */}
            <Separator className="my-4" />
            <div className="flex justify-end">
              <div className="w-72 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('form.subtotal')}</span>
                  <span>{formatCurrency(calculations.subtotal, baseCurrency)}</span>
                </div>
                {discountPercent > 0 && (
                  <div className="flex justify-between text-destructive">
                    <span>{t('form.orderDiscount')} ({discountPercent}%)</span>
                    <span>-{formatCurrency(calculations.orderDiscount, baseCurrency)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('form.vatAmt')}</span>
                  <span>{formatCurrency(calculations.totalVat, baseCurrency)}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-bold text-base">
                  <span>{t('form.grandTotal')}</span>
                  <span>{formatCurrency(calculations.grandTotal, baseCurrency)}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Notes */}
      <div className="space-y-2">
        <Label>{t('form.notes')}</Label>
        <Input
          placeholder={t('form.notesPlaceholder')}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end">
        <Button variant="outline" onClick={handleSaveDraft} disabled={!isValid || loading}>
          {t('form.saveDraft')}
        </Button>
        <Button onClick={handleSubmit} disabled={!isValid || loading}>
          {loading ? tc('loading') : t('form.submitOrder')}
        </Button>
      </div>
    </div>
  );
}
