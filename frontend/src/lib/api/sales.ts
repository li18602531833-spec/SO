/**
 * BazaarFlow Sales Order API Client
 * Handles all API calls for the sales management module
 */

import type {
  SalesOrder,
  SalesOrderCreateDTO,
  SalesOrderItemCreateDTO,
  SalesOrderStatus,
  Customer,
  CustomerCreateDTO,
  CustomerType,
  PaymentMethod,
  PaymentStatus,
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
// Sales Order API
// ============================================================================

export interface SalesOrderListParams {
  page?: number;
  limit?: number;
  status?: SalesOrderStatus;
  customerId?: string;
  warehouseId?: string;
  paymentStatus?: PaymentStatus;
  startDate?: string;
  endDate?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export async function getSalesOrders(
  params: SalesOrderListParams = {}
): Promise<ApiResponse<PaginatedResponse<SalesOrder>>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.status) searchParams.set('status', params.status);
  if (params.customerId) searchParams.set('customerId', params.customerId);
  if (params.warehouseId) searchParams.set('warehouseId', params.warehouseId);
  if (params.paymentStatus) searchParams.set('paymentStatus', params.paymentStatus);
  if (params.startDate) searchParams.set('startDate', params.startDate);
  if (params.endDate) searchParams.set('endDate', params.endDate);
  if (params.search) searchParams.set('search', params.search);
  if (params.sortBy) searchParams.set('sortBy', params.sortBy);
  if (params.sortOrder) searchParams.set('sortOrder', params.sortOrder);

  const query = searchParams.toString();
  return apiRequest(`/sales-orders${query ? `?${query}` : ''}`);
}

export async function getSalesOrder(
  id: string
): Promise<ApiResponse<SalesOrder>> {
  return apiRequest(`/sales-orders/${id}`);
}

export async function createSalesOrder(
  data: SalesOrderCreateDTO
): Promise<ApiResponse<{ id: string; orderNumber: string; total: Money; secondaryTotal?: Money }>> {
  return apiRequest('/sales-orders', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateSalesOrder(
  id: string,
  data: Partial<SalesOrderCreateDTO>
): Promise<ApiResponse<SalesOrder>> {
  return apiRequest(`/sales-orders/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function confirmSalesOrder(
  id: string
): Promise<ApiResponse<{ id: string; status: string; reservedItems: { productId: string; reservedQuantity: number }[] }>> {
  return apiRequest(`/sales-orders/${id}/confirm`, { method: 'POST' });
}

export async function deliverSalesOrder(
  id: string,
  deliveredItems: { itemId: string; deliveredQuantity: number }[],
  notes?: string
): Promise<ApiResponse<{ id: string; status: string }>> {
  return apiRequest(`/sales-orders/${id}/deliver`, {
    method: 'POST',
    body: JSON.stringify({ deliveredItems, notes }),
  });
}

export async function invoiceSalesOrder(
  id: string
): Promise<ApiResponse<{ invoiceId: string; invoiceNumber: string }>> {
  return apiRequest(`/sales-orders/${id}/invoice`, { method: 'POST' });
}

export async function recordSalesOrderPayment(
  id: string,
  amount: Money,
  paymentMethod: PaymentMethod,
  referenceNumber?: string,
  notes?: string
): Promise<ApiResponse<{ id: string; paymentStatus: string; paidAmount: Money }>> {
  return apiRequest(`/sales-orders/${id}/payment`, {
    method: 'POST',
    body: JSON.stringify({ amount, paymentMethod, referenceNumber, notes }),
  });
}

export async function cancelSalesOrder(
  id: string,
  reason: string
): Promise<ApiResponse<{ id: string; status: string }>> {
  return apiRequest(`/sales-orders/${id}/cancel`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

// ============================================================================
// Customer API
// ============================================================================

export interface CustomerListParams {
  page?: number;
  limit?: number;
  search?: string;
  type?: CustomerType;
  isActive?: boolean;
}

export async function getCustomers(
  params: CustomerListParams = {}
): Promise<ApiResponse<PaginatedResponse<Customer>>> {
  const searchParams = new URLSearchParams();
  if (params.page) searchParams.set('page', String(params.page));
  if (params.limit) searchParams.set('limit', String(params.limit));
  if (params.search) searchParams.set('search', params.search);
  if (params.type) searchParams.set('type', params.type);
  if (params.isActive !== undefined) searchParams.set('isActive', String(params.isActive));

  const query = searchParams.toString();
  return apiRequest(`/customers${query ? `?${query}` : ''}`);
}

export async function getCustomer(id: string): Promise<ApiResponse<Customer>> {
  return apiRequest(`/customers/${id}`);
}

export async function createCustomer(
  data: CustomerCreateDTO
): Promise<ApiResponse<{ id: string; customerNumber: string }>> {
  return apiRequest('/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCustomer(
  id: string,
  data: Partial<CustomerCreateDTO>
): Promise<ApiResponse<Customer>> {
  return apiRequest(`/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ============================================================================
// Product API (for sales order item selection)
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
