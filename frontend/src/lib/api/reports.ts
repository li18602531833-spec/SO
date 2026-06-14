/**
 * Reports API Client for BazaarFlow
 */

// ============================================================================
// API Base Configuration
// ============================================================================

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1';

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      success: false,
      message: response.statusText,
    }));
    throw new Error(error.message || `API Error: ${response.status}`);
  }

  const json = await response.json();
  return json.data ?? json;
}

// ============================================================================
// Types
// ============================================================================

export interface SalesReportParams {
  startDate: string;
  endDate: string;
  groupBy?: 'day' | 'week' | 'month';
  warehouseId?: string;
}

export interface PurchaseReportParams {
  startDate: string;
  endDate: string;
  groupBy?: 'day' | 'week' | 'month';
  warehouseId?: string;
}

export interface ProfitReportParams {
  startDate: string;
  endDate: string;
  warehouseId?: string;
}

export interface InventoryReportParams {
  warehouseId?: string;
  categoryId?: string;
}

export interface SalesReportData {
  totalSales: number;
  totalOrders: number;
  averageOrderValue: number;
  items: {
    period: string;
    sales: number;
    orders: number;
    avgOrderValue: number;
  }[];
}

export interface PurchaseReportData {
  totalPurchases: number;
  totalOrders: number;
  averageOrderValue: number;
  items: {
    period: string;
    purchases: number;
    orders: number;
    avgOrderValue: number;
  }[];
}

export interface ProfitReportData {
  totalRevenue: number;
  totalCost: number;
  grossProfit: number;
  grossMargin: number;
  exchangeGainLoss: number;
  netProfit: number;
  netMargin: number;
  items: {
    period: string;
    revenue: number;
    costCNY: number;
    revenueAED: number;
    grossProfit: number;
    exchangeGainLoss: number;
  }[];
}

export interface InventoryReportData {
  totalItems: number;
  totalValue: number;
  totalQuantity: number;
  items: {
    productId: string;
    productSku: string;
    productName: string;
    productNameAr: string;
    warehouseId: string;
    warehouseName: string;
    warehouseNameAr: string;
    quantity: number;
    unitCost: number;
    totalValue: number;
  }[];
}

// ============================================================================
// API Functions
// ============================================================================

export async function fetchSalesReport(params: SalesReportParams): Promise<SalesReportData> {
  const query = new URLSearchParams();
  query.set('startDate', params.startDate);
  query.set('endDate', params.endDate);
  if (params.groupBy) query.set('groupBy', params.groupBy);
  if (params.warehouseId) query.set('warehouseId', params.warehouseId);

  return apiRequest<SalesReportData>(`/reports/sales?${query.toString()}`);
}

export async function fetchPurchaseReport(params: PurchaseReportParams): Promise<PurchaseReportData> {
  const query = new URLSearchParams();
  query.set('startDate', params.startDate);
  query.set('endDate', params.endDate);
  if (params.groupBy) query.set('groupBy', params.groupBy);
  if (params.warehouseId) query.set('warehouseId', params.warehouseId);

  return apiRequest<PurchaseReportData>(`/reports/purchases?${query.toString()}`);
}

export async function fetchProfitReport(params: ProfitReportParams): Promise<ProfitReportData> {
  const query = new URLSearchParams();
  query.set('startDate', params.startDate);
  query.set('endDate', params.endDate);
  if (params.warehouseId) query.set('warehouseId', params.warehouseId);

  return apiRequest<ProfitReportData>(`/reports/profit?${query.toString()}`);
}

export async function fetchInventoryReport(params?: InventoryReportParams): Promise<InventoryReportData> {
  const query = new URLSearchParams();
  if (params?.warehouseId) query.set('warehouseId', params.warehouseId);
  if (params?.categoryId) query.set('categoryId', params.categoryId);

  const qs = query.toString();
  return apiRequest<InventoryReportData>(`/reports/inventory${qs ? `?${qs}` : ''}`);
}
