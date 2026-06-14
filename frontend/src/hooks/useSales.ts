/**
 * BazaarFlow Sales Hooks
 * React Query hooks for the sales management module
 */

'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  getSalesOrders,
  getSalesOrder,
  createSalesOrder,
  confirmSalesOrder,
  deliverSalesOrder,
  invoiceSalesOrder,
  recordSalesOrderPayment,
  cancelSalesOrder,
  getCustomers,
  getCustomer,
  createCustomer,
  updateCustomer,
  getProducts,
  getWarehouses,
  getExchangeRates,
  type SalesOrderListParams,
  type CustomerListParams,
  type ProductListParams,
} from '@/lib/api/sales';
import type { SalesOrderCreateDTO, CustomerCreateDTO, Money, PaymentMethod } from '../../../shared/types/api';

// ============================================================================
// Sales Order Hooks
// ============================================================================

export function useSalesOrders(params: SalesOrderListParams = {}) {
  return useQuery({
    queryKey: ['sales-orders', params],
    queryFn: async () => {
      const res = await getSalesOrders(params);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });
}

export function useSalesOrder(id: string) {
  return useQuery({
    queryKey: ['sales-order', id],
    queryFn: async () => {
      const res = await getSalesOrder(id);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: SalesOrderCreateDTO) => createSalesOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
    },
  });
}

export function useConfirmSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => confirmSalesOrder(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['sales-order', id] });
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
    },
  });
}

export function useDeliverSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, deliveredItems, notes }: { id: string; deliveredItems: { itemId: string; deliveredQuantity: number }[]; notes?: string }) =>
      deliverSalesOrder(id, deliveredItems, notes),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['sales-order', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
    },
  });
}

export function useInvoiceSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => invoiceSalesOrder(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: ['sales-order', id] });
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
    },
  });
}

export function useRecordPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount, paymentMethod, referenceNumber, notes }: {
      id: string;
      amount: Money;
      paymentMethod: PaymentMethod;
      referenceNumber?: string;
      notes?: string;
    }) => recordSalesOrderPayment(id, amount, paymentMethod, referenceNumber, notes),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['sales-order', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
    },
  });
}

export function useCancelSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) => cancelSalesOrder(id, reason),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['sales-order', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['sales-orders'] });
    },
  });
}

// ============================================================================
// Customer Hooks
// ============================================================================

export function useCustomers(params: CustomerListParams = {}) {
  return useQuery({
    queryKey: ['customers', params],
    queryFn: async () => {
      const res = await getCustomers(params);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });
}

export function useCustomer(id: string) {
  return useQuery({
    queryKey: ['customer', id],
    queryFn: async () => {
      const res = await getCustomer(id);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
    enabled: !!id,
  });
}

export function useCreateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CustomerCreateDTO) => createCustomer(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

export function useUpdateCustomer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CustomerCreateDTO> }) =>
      updateCustomer(id, data),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['customer', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

// ============================================================================
// Product & Warehouse Hooks
// ============================================================================

export function useSalesProducts(params: ProductListParams = {}) {
  return useQuery({
    queryKey: ['sales-products', params],
    queryFn: async () => {
      const res = await getProducts(params);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });
}

export function useSalesWarehouses() {
  return useQuery({
    queryKey: ['sales-warehouses'],
    queryFn: async () => {
      const res = await getWarehouses();
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
  });
}

export function useSalesExchangeRates(base: string = 'AED') {
  return useQuery({
    queryKey: ['exchange-rates', base],
    queryFn: async () => {
      const res = await getExchangeRates(base as any);
      if (!res.success) throw new Error(res.message);
      return res.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
