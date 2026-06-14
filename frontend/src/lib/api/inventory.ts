/**
 * Inventory API Client for BazaarFlow
 */

import type {
  Stock,
  StockMovement,
  StockTransferCreateDTO,
  StockAdjustmentCreateDTO,
  Warehouse,
  WarehouseCreateDTO,
  WarehouseUpdateDTO,
  StockQueryParams,
  StockSummary,
} from '../../../../shared/types/inventory';
import type { PaginatedResponse, ApiResponse } from '../../../../shared/types/api';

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
// Warehouse API
// ============================================================================

export async function fetchWarehouses(): Promise<Warehouse[]> {
  return apiRequest<Warehouse[]>('/warehouses');
}

export async function fetchWarehouse(id: string): Promise<Warehouse> {
  return apiRequest<Warehouse>(`/warehouses/${id}`);
}

export async function createWarehouse(data: WarehouseCreateDTO): Promise<Warehouse> {
  return apiRequest<Warehouse>('/warehouses', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateWarehouse(id: string, data: WarehouseUpdateDTO): Promise<Warehouse> {
  return apiRequest<Warehouse>(`/warehouses/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

// ============================================================================
// Stock API
// ============================================================================

export async function fetchStockList(params?: StockQueryParams): Promise<PaginatedResponse<Stock>> {
  const query = new URLSearchParams();
  if (params?.warehouseId) query.set('warehouseId', params.warehouseId);
  if (params?.search) query.set('search', params.search);
  if (params?.status) {
    const statuses = Array.isArray(params.status) ? params.status : [params.status];
    statuses.forEach((s) => query.append('status', s));
  }
  if (params?.includeZeroStock !== undefined) query.set('includeZeroStock', String(params.includeZeroStock));

  const qs = query.toString();
  return apiRequest<PaginatedResponse<Stock>>(`/stock${qs ? `?${qs}` : ''}`);
}

export async function fetchStockSummary(warehouseId?: string): Promise<StockSummary> {
  const qs = warehouseId ? `?warehouseId=${warehouseId}` : '';
  return apiRequest<StockSummary>(`/stock/summary${qs}`);
}

// ============================================================================
// Stock Movement API
// ============================================================================

export async function fetchStockMovements(params?: {
  warehouseId?: string;
  type?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResponse<StockMovement>> {
  const query = new URLSearchParams();
  if (params?.warehouseId) query.set('warehouseId', params.warehouseId);
  if (params?.type) query.set('type', params.type);
  if (params?.page) query.set('page', String(params.page));
  if (params?.limit) query.set('limit', String(params.limit));

  const qs = query.toString();
  return apiRequest<PaginatedResponse<StockMovement>>(`/stock/movements${qs ? `?${qs}` : ''}`);
}

export async function createStockTransfer(data: StockTransferCreateDTO): Promise<StockMovement> {
  return apiRequest<StockMovement>('/stock/transfers', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function createStockAdjustment(data: StockAdjustmentCreateDTO): Promise<StockMovement> {
  return apiRequest<StockMovement>('/stock/adjustments', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}
