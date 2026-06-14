'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { SalesOrderForm } from '@/components/sales';
import type { SalesOrderItemCreateDTO, CurrencyCode, Product, Customer, Warehouse } from '../../../../../../../shared/types/api';

// ============================================================================
// Mock Data
// ============================================================================

const mockCustomers: Customer[] = [
  {
    id: 'cust_001', customerNumber: 'CUST-001', type: 'company', name: 'Dubai Electronics', nameAr: 'إلكترونيات دبي',
    email: 'sales@dubai-electronics.com', phone: '+97142345678', vatNumber: '123456789000002',
    creditLimit: { amount: 100000, currency: 'AED' }, currentBalance: { amount: 25000, currency: 'AED' },
    paymentTerms: 30, priceLevel: 'wholesale', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'cust_002', customerNumber: 'CUST-002', type: 'company', name: 'Gulf Trading Co', nameAr: 'شركة الخليج التجارية',
    email: 'info@gulftrading.ae', phone: '+97143456789', creditLimit: { amount: 50000, currency: 'AED' },
    currentBalance: { amount: 15000, currency: 'AED' }, paymentTerms: 15, priceLevel: 'retail',
    isActive: true, createdAt: '2024-01-02T00:00:00Z', updatedAt: '2024-01-02T00:00:00Z',
  },
  {
    id: 'cust_003', customerNumber: 'CUST-003', type: 'individual', name: 'Mohammed Al-Rashid', nameAr: 'محمد الراشد',
    phone: '+966501234567', currentBalance: { amount: 0, currency: 'SAR' },
    isActive: true, createdAt: '2024-01-03T00:00:00Z', updatedAt: '2024-01-03T00:00:00Z',
  },
  {
    id: 'cust_004', customerNumber: 'CUST-004', type: 'government', name: 'Abu Dhabi Tech', nameAr: 'تقنية أبوظبي',
    email: 'info@adt.ae', phone: '+97126543210', creditLimit: { amount: 200000, currency: 'AED' },
    currentBalance: { amount: 0, currency: 'AED' }, paymentTerms: 45,
    isActive: true, createdAt: '2024-01-05T00:00:00Z', updatedAt: '2024-01-05T00:00:00Z',
  },
];

const mockWarehouses: Warehouse[] = [
  {
    id: 'wh_main', code: 'MAIN', name: 'Main Warehouse', nameAr: 'المستودع الرئيسي',
    type: 'main', address: { street: 'Industrial Area', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' },
    isDefault: true, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'wh_riyadh', code: 'RYD', name: 'Riyadh Warehouse', nameAr: 'مستودع الرياض',
    type: 'branch', address: { street: 'King Fahd Road', city: 'Riyadh', state: 'Riyadh', country: 'SA', countryCode: 'SA' },
    isDefault: false, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
  },
];

const mockProducts: Product[] = [
  {
    id: 'prd_001', sku: 'LAPTOP-001', name: 'MacBook Pro 14', nameAr: 'ماك بوك برو 14',
    category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
    images: [], unit: 'piece', costPrice: { amount: 8000, currency: 'AED' }, sellingPrice: { amount: 10999, currency: 'AED' },
    minStockLevel: 5, attributes: [], isActive: true, trackInventory: true, taxCode: 'VAT-STD',
    createdAt: '2024-01-10T08:00:00Z', updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'prd_002', sku: 'PHONE-001', name: 'iPhone 15 Pro', nameAr: 'آيفون 15 برو',
    category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
    images: [], unit: 'piece', costPrice: { amount: 3500, currency: 'AED' }, sellingPrice: { amount: 4999, currency: 'AED' },
    minStockLevel: 10, attributes: [], isActive: true, trackInventory: true, taxCode: 'VAT-STD',
    createdAt: '2024-01-10T08:00:00Z', updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'prd_003', sku: 'TABLET-001', name: 'iPad Air M2', nameAr: 'آيباد اير M2',
    category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
    images: [], unit: 'piece', costPrice: { amount: 2200, currency: 'AED' }, sellingPrice: { amount: 3199, currency: 'AED' },
    minStockLevel: 8, attributes: [], isActive: true, trackInventory: true, taxCode: 'VAT-STD',
    createdAt: '2024-01-10T08:00:00Z', updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'prd_004', sku: 'AUDIO-001', name: 'AirPods Pro 2', nameAr: 'إيربودز برو 2',
    category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
    images: [], unit: 'piece', costPrice: { amount: 600, currency: 'AED' }, sellingPrice: { amount: 899, currency: 'AED' },
    minStockLevel: 20, attributes: [], isActive: true, trackInventory: true, taxCode: 'VAT-STD',
    createdAt: '2024-01-10T08:00:00Z', updatedAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'prd_005', sku: 'WATCH-001', name: 'Apple Watch Ultra 2', nameAr: 'آبل واتش ألترا 2',
    category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
    images: [], unit: 'piece', costPrice: { amount: 2500, currency: 'AED' }, sellingPrice: { amount: 3599, currency: 'AED' },
    minStockLevel: 5, attributes: [], isActive: true, trackInventory: true, taxCode: 'VAT-STD',
    createdAt: '2024-01-10T08:00:00Z', updatedAt: '2024-01-15T10:30:00Z',
  },
];

// ============================================================================
// Page Component
// ============================================================================

export default function NewSalesOrderPage() {
  const t = useTranslations('sales');
  const tc = useTranslations('common');
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (data: any) => {
    setLoading(true);
    try {
      // Simulate API call
      console.log('Submitting sales order:', data);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      router.push('./sales');
    } catch (error) {
      console.error('Failed to create sales order:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraft = async (data: any) => {
    setLoading(true);
    try {
      console.log('Saving draft:', data);
      await new Promise((resolve) => setTimeout(resolve, 500));
      router.push('./sales');
    } catch (error) {
      console.error('Failed to save draft:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push('./sales')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{t('newOrder')}</h1>
          <p className="text-muted-foreground mt-1">{t('newOrderDesc')}</p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle>{t('form.title')}</CardTitle>
        </CardHeader>
        <CardContent>
          <SalesOrderForm
            customers={mockCustomers}
            warehouses={mockWarehouses}
            products={mockProducts}
            onSubmit={handleSubmit}
            onSaveDraft={handleSaveDraft}
            loading={loading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
