/**
 * New Purchase Order Page
 * Form for creating a new purchase order
 */

'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { PurchaseOrderForm } from '@/components/purchases/PurchaseOrderForm';
import { useCreatePurchaseOrder, useExchangeRates } from '@/hooks/usePurchases';
import type {
  PurchaseOrderCreateDTO,
  Product,
  Supplier,
  Warehouse,
} from '../../../../../../../shared/types/api';

// Mock data for demo
const MOCK_SUPPLIERS: Supplier[] = [
  {
    id: 'sup_001',
    supplierNumber: 'SUP-001',
    name: 'Tech Distributors LLC',
    nameAr: 'موزعو التقنية',
    contactPerson: 'Ali Hassan',
    email: 'orders@techdist.ae',
    phone: '+97142345679',
    vatNumber: '123456789000004',
    currentBalance: { amount: -75000, currency: 'AED' },
    paymentTerms: 45,
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: 'sup_002',
    supplierNumber: 'SUP-002',
    name: 'China Electronics Direct',
    nameAr: 'إلكترونيات الصين مباشرة',
    contactPerson: 'Li Wei',
    email: 'export@ced.cn',
    phone: '+861234567890',
    currentBalance: { amount: -120000, currency: 'CNY' },
    paymentTerms: 60,
    isActive: true,
    createdAt: '2024-01-05',
    updatedAt: '2024-01-05',
  },
  {
    id: 'sup_003',
    supplierNumber: 'SUP-003',
    name: 'Gulf Mobile Accessories',
    nameAr: 'إكسسوارات الخليج للهواتف',
    contactPerson: 'Mohammed Al-Rashid',
    email: 'info@gulfmobile.ae',
    phone: '+971501234567',
    currentBalance: { amount: -25000, currency: 'AED' },
    paymentTerms: 30,
    isActive: true,
    createdAt: '2024-01-10',
    updatedAt: '2024-01-10',
  },
];

const MOCK_WAREHOUSES: Warehouse[] = [
  {
    id: 'wh_main',
    code: 'MAIN',
    name: 'Main Warehouse',
    nameAr: 'المستودع الرئيسي',
    type: 'main',
    address: { street: 'Industrial Area 5', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' },
    isDefault: true,
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
  {
    id: 'wh_branch',
    code: 'BRANCH',
    name: 'Branch Warehouse',
    nameAr: 'مستودع الفرع',
    type: 'branch',
    address: { street: 'Business Bay', city: 'Dubai', state: 'Dubai', country: 'UAE', countryCode: 'AE' },
    isDefault: false,
    isActive: true,
    createdAt: '2024-01-01',
    updatedAt: '2024-01-01',
  },
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: 'prd_123',
    sku: 'LAPTOP-001',
    name: 'MacBook Pro 14',
    nameAr: 'ماك بوك برو 14',
    category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
    unit: 'piece',
    costPrice: { amount: 8000, currency: 'AED' },
    sellingPrice: { amount: 10999, currency: 'AED' },
    images: [],
    minStockLevel: 5,
    isActive: true,
    trackInventory: true,
    taxCode: 'VAT-STD',
    attributes: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-15',
  },
  {
    id: 'prd_456',
    sku: 'PHONE-001',
    name: 'iPhone 15 Pro',
    nameAr: 'آيفون 15 برو',
    category: { id: 'cat_electronics', name: 'Electronics', nameAr: 'إلكترونيات', level: 0, path: 'electronics', isActive: true },
    unit: 'piece',
    costPrice: { amount: 4200, currency: 'AED' },
    sellingPrice: { amount: 5999, currency: 'AED' },
    images: [],
    minStockLevel: 10,
    isActive: true,
    trackInventory: true,
    taxCode: 'VAT-STD',
    attributes: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-15',
  },
  {
    id: 'prd_789',
    sku: 'CABLE-001',
    name: 'USB-C Cable',
    nameAr: 'كابل USB-C',
    category: { id: 'cat_accessories', name: 'Accessories', nameAr: 'إكسسوارات', level: 0, path: 'accessories', isActive: true },
    unit: 'piece',
    costPrice: { amount: 15, currency: 'AED' },
    sellingPrice: { amount: 49, currency: 'AED' },
    images: [],
    minStockLevel: 50,
    isActive: true,
    trackInventory: true,
    taxCode: 'VAT-STD',
    attributes: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-15',
  },
  {
    id: 'prd_101',
    sku: 'CASE-001',
    name: 'iPhone 15 Case',
    nameAr: 'غلاف آيفون 15',
    category: { id: 'cat_accessories', name: 'Accessories', nameAr: 'إكسسوارات', level: 0, path: 'accessories', isActive: true },
    unit: 'piece',
    costPrice: { amount: 25, currency: 'AED' },
    sellingPrice: { amount: 89, currency: 'AED' },
    images: [],
    minStockLevel: 30,
    isActive: true,
    trackInventory: true,
    taxCode: 'VAT-STD',
    attributes: [],
    createdAt: '2024-01-10',
    updatedAt: '2024-01-15',
  },
];

export default function NewPurchaseOrderPage() {
  const t = useTranslations('purchases');
  const locale = useLocale();
  const router = useRouter();
  const createMutation = useCreatePurchaseOrder();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Mock exchange rate; in production use useExchangeRates hook
  const exchangeRate = 1.98;

  const handleSubmit = useCallback(
    async (data: PurchaseOrderCreateDTO, saveAsDraft: boolean) => {
      setIsSubmitting(true);
      try {
        // In production: await createMutation.mutateAsync(data);
        console.log('Creating purchase order:', { data, saveAsDraft });
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        router.push(`/${locale}/dashboard/purchases`);
      } catch (error) {
        console.error('Failed to create purchase order:', error);
      } finally {
        setIsSubmitting(false);
      }
    },
    [router, locale]
  );

  const handleCancel = useCallback(() => {
    router.back();
  }, [router]);

  const handleExchangeRateRefresh = useCallback(() => {
    // In production: refetch exchange rates
    console.log('Refreshing exchange rates...');
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold">{t('new.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('new.subtitle')}</p>
      </div>

      {/* Form */}
      <PurchaseOrderForm
        suppliers={MOCK_SUPPLIERS}
        warehouses={MOCK_WAREHOUSES}
        products={MOCK_PRODUCTS}
        exchangeRate={exchangeRate}
        onExchangeRateRefresh={handleExchangeRateRefresh}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
