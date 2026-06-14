/**
 * BazaarFlow Purchase Order API Client
 * Handles all API calls for the purchase management module
 */

import type {
  PurchaseOrder,
  PurchaseOrderCreateDTO,
  PurchaseOrderItemCreateDTO,
  PurchaseOrderStatus,
  Supplier,
  SupplierCreateDTO,
  Product,
  Warehouse,
  PaginatedResponse,
  ApiResponse,
  Money,
  CurrencyCode,
} from '../../../../shared/types/api';

// ============================================================================
// API Base Configuration
// ============================================================================

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || '/api/v1';

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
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

  return response.json();
}

// ============================================================================
// Purchase Order API
// ============================================================================

export interface PurchaseOrderListParams {
  page?: number;
  limit?: number;
  status?: PurchaseOrderStatus;
  supplierId?: string;
  warehouseId?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export async function getPurchaseOrders(
  params: PurchaseOrderListParams = {}
): Promise<ApiResponse<PaginatedResponse<PurchaseOrder>>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.status) searchParams.set('status', params.status);
  if (params.supplierId) searchParams.set('supplierId', params.supplierId);
  if (params.warehouseId) searchParams.set('warehouseId', params.warehouseId);
  if (params.startDate) searchParams.set('startDate', params.startDate);
  if (params.endDate) searchParams.set('endDate', params.endDate);
  if (params.search) searchParams.set('search', params.search);
  if (params.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);

  const query = searchParams.toString();
  return apiRequest(`/purchase-orders${query ? `?${query}` : ''}`);
}

export async function getPurchaseOrder(
  id: string
): Promise<ApiResponse<PurchaseOrder>> {
  return apiRequest(`/purchase-orders/${id}`);
}

export async function createPurchaseOrder(
  data: PurchaseOrderCreateDTO
): Promise<ApiResponse<{ id: string; orderNumber: string; total: Money; secondaryTotal?: Money }>> {
  return apiRequest('/purchase-orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updatePurchaseOrder(
  id: string,
  data: Partial<PurchaseOrderCreateDTO>
): Promise<ApiResponse<PurchaseOrder>> {
  return apiRequest(`/purchase-orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function approvePurchaseOrder(
  id: string
): Promise<ApiResponse<{ id: string; status: string; approvedAt: string }>> {
  return apiRequest(`/purchase-orders/${id}/approve`, { method: 'POST' });
}

export async function receivePurchaseOrderItems(
  id: string,
  items: { itemId: string; receivedQuantity: number }[],
  notes?: string
): Promise<ApiResponse<{
  purchaseOrderId: string;
  status: string;
  stockMovements: { id: string; productId: string; quantity: number }[];
}>> {
  return apiRequest(`/purchase-orders/${id}/receive`, {
    method: 'POST',
    body: JSON.stringify({ items, notes }),
  });
}

export async function cancelPurchaseOrder(
  id: string,
  reason: string
): Promise<ApiResponse<{ id: string; status: string }>> {
  return apiRequest(`/purchase-orders/${id}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

// ============================================================================
// Supplier API
// ============================================================================

export interface SupplierListParams {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export async function getSuppliers(
  params: SupplierListParams = {}
): Promise<ApiResponse<PaginatedResponse<Supplier>>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.search) searchParams.set('search', params.search);
  if (params.isActive !== undefined) searchParams.set('isActive', String(params.isActive));

  const query = searchParams.toString();
  return apiRequest(`/suppliers${query ? `?${query}` : ''}`);
}

export async function getSupplier(id: string): Promise<ApiResponse<Supplier>> {
  return apiRequest(`/suppliers/${id}`);
}

export async function createSupplier(
  data: SupplierCreateDTO
): Promise<ApiResponse<{ id: string; supplierNumber: string }>> {
  return apiRequest('/suppliers', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateSupplier(
  id: string,
  data: Partial<SupplierCreateDTO>
): Promise<ApiResponse<Supplier>> {
  return apiRequest(`/suppliers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ============================================================================
// Product API (for purchase order item selection)
// ============================================================================

export interface ProductListParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  isActive?: boolean;
}

export async function getProducts(
  params: ProductListParams = {}
): Promise<ApiResponse<PaginatedResponse<Product>>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.search) searchParams.set('search', params.search);
  if (params.categoryId) searchParams.set('categoryId', params.categoryId);
  if (params.isActive !== undefined) searchParams.set('isActive', String(params.isActive));

  const query = searchParams.toString();
  return apiRequest(`/products${query ? `?${query}` : ''}`);
}

// ============================================================================
// Warehouse API
// ============================================================================

export async function getWarehouses(): Promise<ApiResponse<Warehouse[]>> {
  return apiRequest('/warehouses');
}

// ============================================================================
// Exchange Rate API
// ============================================================================

export interface ExchangeRateResponse {
  base: CurrencyCode;
  rates: Record<CurrencyCode, number>;
  lastUpdate: string;
  source: string;
}

export async function getExchangeRates(
  base: CurrencyCode = 'AED'
): Promise<ApiResponse<ExchangeRateResponse>> {
  return apiRequest(`/exchange-rates?base=${base}`);
}
