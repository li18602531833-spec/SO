/**
 * BazaarFlow Purchase Hooks
 * React Query hooks for the purchase management module
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getPurchaseOrders,
  getPurchaseOrder,
  createPurchaseOrder,
  updatePurchaseOrder,
  approvePurchaseOrder,
  receivePurchaseOrderItems,
  cancelPurchaseOrder,
  getSuppliers,
  getSupplier,
  createSupplier,
  updateSupplier,
  getProducts,
  getWarehouses,
  getExchangeRates,
  type PurchaseOrderListParams,
  type SupplierListParams,
  type ProductListParams,
} from '@/lib/api/purchases';
import type { PurchaseOrderCreateDTO, SupplierCreateDTO, CurrencyCode } from '../../../shared/types/api';

// ============================================================================
// Query Key Factory
// ============================================================================

export const purchaseKeys = {
  all: ['purchases'] as const,
  lists: () => [...purchaseKeys.all, 'list'] as const,
  list: (params: PurchaseOrderListParams) => [...purchaseKeys.lists(), params] as const,
  details: () => [...purchaseKeys.all, 'detail'] as const,
  detail: (id: string) => [...purchaseKeys.details(), id] as const,
};

export const supplierKeys = {
  all: ['suppliers'] as const,
  lists: () => [...supplierKeys.all, 'list'] as const,
  list: (params: SupplierListParams) => [...supplierKeys.lists(), params] as const,
  details: () => [...supplierKeys.all, 'detail'] as const,
  detail: (id: string) => [...supplierKeys.details(), id] as const,
};

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductListParams) => [...productKeys.lists(), params] as const,
};

// ============================================================================
// Purchase Order Hooks
// ============================================================================

export function usePurchaseOrders(params: PurchaseOrderListParams = {}) {
  return useQuery({
    queryKey: purchaseKeys.list(params),
    queryFn: async () => {
      const response = await getPurchaseOrders(params);
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
  });
}

export function usePurchaseOrder(id: string) {
  return useQuery({
    queryKey: purchaseKeys.detail(id),
    queryFn: async () => {
      const response = await getPurchaseOrder(id);
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
    enabled: !!id,
  });
}

export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PurchaseOrderCreateDTO) => createPurchaseOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
    },
  });
}

export function useUpdatePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<PurchaseOrderCreateDTO> }) =>
      updatePurchaseOrder(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
      queryClient.invalidateQueries({ queryKey: purchaseKeys.detail(variables.id) });
    },
  });
}

export function useApprovePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => approvePurchaseOrder(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
      queryClient.invalidateQueries({ queryKey: purchaseKeys.detail(id) });
    },
  });
}

export function useReceivePurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      items,
      notes,
    }: {
      id: string;
      items: { itemId: string; receivedQuantity: number }[];
      notes?: string;
    }) => receivePurchaseOrderItems(id, items, notes),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
      queryClient.invalidateQueries({ queryKey: purchaseKeys.detail(variables.id) });
    },
  });
}

export function useCancelPurchaseOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      cancelPurchaseOrder(id, reason),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: purchaseKeys.lists() });
      queryClient.invalidateQueries({ queryKey: purchaseKeys.detail(variables.id) });
    },
  });
}

// ============================================================================
// Supplier Hooks
// ============================================================================

export function useSuppliers(params: SupplierListParams = {}) {
  return useQuery({
    queryKey: supplierKeys.list(params),
    queryFn: async () => {
      const response = await getSuppliers(params);
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
  });
}

export function useSupplier(id: string) {
  return useQuery({
    queryKey: supplierKeys.detail(id),
    queryFn: async () => {
      const response = await getSupplier(id);
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
    enabled: !!id,
  });
}

export function useCreateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SupplierCreateDTO) => createSupplier(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
    },
  });
}

export function useUpdateSupplier() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<SupplierCreateDTO> }) =>
      updateSupplier(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: supplierKeys.lists() });
      queryClient.invalidateQueries({ queryKey: supplierKeys.detail(variables.id) });
    },
  });
}

// ============================================================================
// Product & Warehouse Hooks (for form selects)
// ============================================================================

export function useProducts(params: ProductListParams = {}) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: async () => {
      const response = await getProducts(params);
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
  });
}

export function useWarehouses() {
  return useQuery({
    queryKey: ['warehouses'],
    queryFn: async () => {
      const response = await getWarehouses();
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
  });
}

// ============================================================================
// Exchange Rate Hook
// ============================================================================

export function useExchangeRates(base: CurrencyCode = 'AED') {
  return useQuery({
    queryKey: ['exchangeRates', base],
    queryFn: async () => {
      const response = await getExchangeRates(base);
      if (!response.success) throw new Error(response.message);
      return response.data;
    },
    refetchInterval: 300000, // Refresh every 5 minutes
  });
}
