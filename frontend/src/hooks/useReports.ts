'use client';

import { useState, useCallback } from 'react';
import {
  fetchSalesReport,
  fetchPurchaseReport,
  fetchProfitReport,
  fetchInventoryReport,
  type SalesReportData,
  type SalesReportParams,
  type PurchaseReportData,
  type PurchaseReportParams,
  type ProfitReportData,
  type ProfitReportParams,
  type InventoryReportData,
  type InventoryReportParams,
} from '@/lib/api/reports';

// ============================================================================
// Mock Report Data
// ============================================================================

const mockSalesReport: SalesReportData = {
  totalSales: 567890,
  totalOrders: 234,
  averageOrderValue: 2427,
  items: [
    { period: '2024-W01', sales: 85000, orders: 35, avgOrderValue: 2429 },
    { period: '2024-W02', sales: 92000, orders: 38, avgOrderValue: 2421 },
    { period: '2024-W03', sales: 78000, orders: 32, avgOrderValue: 2438 },
    { period: '2024-W04', sales: 105000, orders: 43, avgOrderValue: 2442 },
    { period: '2024-W05', sales: 112000, orders: 46, avgOrderValue: 2435 },
    { period: '2024-W06', sales: 95890, orders: 40, avgOrderValue: 2397 },
  ],
};

const mockPurchaseReport: PurchaseReportData = {
  totalPurchases: 345600,
  totalOrders: 89,
  averageOrderValue: 3883,
  items: [
    { period: '2024-W01', purchases: 52000, orders: 14, avgOrderValue: 3714 },
    { period: '2024-W02', purchases: 68000, orders: 17, avgOrderValue: 4000 },
    { period: '2024-W03', purchases: 45000, orders: 12, avgOrderValue: 3750 },
    { period: '2024-W04', purchases: 72000, orders: 18, avgOrderValue: 4000 },
    { period: '2024-W05', purchases: 58600, orders: 15, avgOrderValue: 3907 },
    { period: '2024-W06', purchases: 50000, orders: 13, avgOrderValue: 3846 },
  ],
};

const mockProfitReport: ProfitReportData = {
  totalRevenue: 567890,
  totalCost: 345600,
  grossProfit: 222290,
  grossMargin: 39.1,
  exchangeGainLoss: 12500,
  netProfit: 234790,
  netMargin: 41.3,
  items: [
    { period: '2024-W01', revenue: 85000, costCNY: 198000, revenueAED: 85000, grossProfit: 33000, exchangeGainLoss: 2100 },
    { period: '2024-W02', revenue: 92000, costCNY: 215000, revenueAED: 92000, grossProfit: 36000, exchangeGainLoss: 2300 },
    { period: '2024-W03', revenue: 78000, costCNY: 180000, revenueAED: 78000, grossProfit: 30500, exchangeGainLoss: 1900 },
    { period: '2024-W04', revenue: 105000, costCNY: 250000, revenueAED: 105000, grossProfit: 41200, exchangeGainLoss: 2600 },
    { period: '2024-W05', revenue: 112000, costCNY: 268000, revenueAED: 112000, grossProfit: 43800, exchangeGainLoss: 2800 },
    { period: '2024-W06', revenue: 95890, costCNY: 228000, revenueAED: 95890, grossProfit: 37790, exchangeGainLoss: 2400 },
  ],
};

const mockInventoryReport: InventoryReportData = {
  totalItems: 8,
  totalValue: 1502119,
  totalQuantity: 535,
  items: [
    { productId: 'p-001', productSku: 'IPH-15P-128', productName: 'iPhone 15 Pro 128GB', productNameAr: 'آيفون 15 برو 128 جيجا', warehouseId: 'wh-001', warehouseName: 'Dubai Main', warehouseNameAr: 'المستودع الرئيسي دبي', quantity: 150, unitCost: 6800, totalValue: 1020000 },
    { productId: 'p-002', productSku: 'SAM-S24-256', productName: 'Samsung Galaxy S24', productNameAr: 'سامسونج جالكسي S24', warehouseId: 'wh-001', warehouseName: 'Dubai Main', warehouseNameAr: 'المستودع الرئيسي دبي', quantity: 85, unitCost: 3200, totalValue: 272000 },
    { productId: 'p-003', productSku: 'USB-C-CABLE', productName: 'USB-C Cable', productNameAr: 'كابل USB-C', warehouseId: 'wh-001', warehouseName: 'Dubai Main', warehouseNameAr: 'المستودع الرئيسي دبي', quantity: 45, unitCost: 15, totalValue: 675 },
    { productId: 'p-004', productSku: 'AIRPODS-PRO2', productName: 'AirPods Pro 2', productNameAr: 'إيربودز برو 2', warehouseId: 'wh-001', warehouseName: 'Dubai Main', warehouseNameAr: 'المستودع الرئيسي دبي', quantity: 0, unitCost: 450, totalValue: 0 },
    { productId: 'p-005', productSku: 'MB-AIR-M3', productName: 'MacBook Air M3', productNameAr: 'ماك بوك إير M3', warehouseId: 'wh-002', warehouseName: 'Abu Dhabi Branch', warehouseNameAr: 'فرع أبوظبي', quantity: 25, unitCost: 8200, totalValue: 205000 },
    { productId: 'p-006', productSku: 'SCR-PROTECT', productName: 'Screen Protector', productNameAr: 'حماية الشاشة', warehouseId: 'wh-002', warehouseName: 'Abu Dhabi Branch', warehouseNameAr: 'فرع أبوظبي', quantity: 18, unitCost: 8, totalValue: 144 },
    { productId: 'p-007', productSku: 'WIRELESS-CHG', productName: 'Wireless Charger', productNameAr: 'شاحن لاسلكي', warehouseId: 'wh-001', warehouseName: 'Dubai Main', warehouseNameAr: 'المستودع الرئيسي دبي', quantity: 200, unitCost: 35, totalValue: 7000 },
    { productId: 'p-008', productSku: 'CASE-IPH15', productName: 'iPhone 15 Case', productNameAr: 'غطاء آيفون 15', warehouseId: 'wh-003', warehouseName: 'Sharjah Transit', warehouseNameAr: 'ترانزيت الشارقة', quantity: 12, unitCost: 25, totalValue: 300 },
  ],
};

// ============================================================================
// useSalesReport Hook
// ============================================================================

export function useSalesReport() {
  const [data, setData] = useState<SalesReportData>(mockSalesReport);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (params: SalesReportParams) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchSalesReport(params);
      setData(result);
    } catch {
      setData(mockSalesReport);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, load };
}

// ============================================================================
// usePurchaseReport Hook
// ============================================================================

export function usePurchaseReport() {
  const [data, setData] = useState<PurchaseReportData>(mockPurchaseReport);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (params: PurchaseReportParams) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchPurchaseReport(params);
      setData(result);
    } catch {
      setData(mockPurchaseReport);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, load };
}

// ============================================================================
// useProfitReport Hook
// ============================================================================

export function useProfitReport() {
  const [data, setData] = useState<ProfitReportData>(mockProfitReport);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (params: ProfitReportParams) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchProfitReport(params);
      setData(result);
    } catch {
      setData(mockProfitReport);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, load };
}

// ============================================================================
// useInventoryReport Hook
// ============================================================================

export function useInventoryReport() {
  const [data, setData] = useState<InventoryReportData>(mockInventoryReport);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (params?: InventoryReportParams) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchInventoryReport(params);
      setData(result);
    } catch {
      setData(mockInventoryReport);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, load };
}
