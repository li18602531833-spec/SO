'use client';

import { useState, useCallback } from 'react';
import type {
  Stock,
  StockMovement,
  StockTransferCreateDTO,
  StockAdjustmentCreateDTO,
  Warehouse,
  WarehouseCreateDTO,
  WarehouseUpdateDTO,
  StockQueryParams,
} from '../../../shared/types/inventory';
import {
  fetchWarehouses,
  fetchStockList,
  fetchStockMovements,
  createStockTransfer,
  createStockAdjustment,
  createWarehouse,
  updateWarehouse,
} from '@/lib/api/inventory';

// Re-export types for convenience
export type { WarehouseCreateDTO, WarehouseType, Stock, StockMovement, Warehouse } from '../../../shared/types/inventory';

// ============================================================================
// Mock Data for Development
// ============================================================================

const mockWarehouses: Warehouse[] = [
  {
    id: 'wh-001',
    code: 'WH-DXB',
    name: 'Dubai Main Warehouse',
    nameAr: 'المستودع الرئيسي دبي',
    type: 'main',
    address: {
      street: 'Al Quoz Industrial Area',
      city: 'Dubai',
      state: 'Dubai',
      country: 'UAE',
      countryCode: 'AE',
    },
    isDefault: true,
    isActive: true,
    capacity: 10000,
    utilizationPercent: 68,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'wh-002',
    code: 'WH-AUH',
    name: 'Abu Dhabi Branch',
    nameAr: 'فرع أبوظبي',
    type: 'branch',
    address: {
      street: 'Mussafah Industrial',
      city: 'Abu Dhabi',
      state: 'Abu Dhabi',
      country: 'UAE',
      countryCode: 'AE',
    },
    isDefault: false,
    isActive: true,
    capacity: 5000,
    utilizationPercent: 42,
    createdAt: '2024-01-05T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'wh-003',
    code: 'WH-SHJ',
    name: 'Sharjah Transit',
    nameAr: 'ترانزيت الشارقة',
    type: 'transit',
    address: {
      street: 'SAIF Zone',
      city: 'Sharjah',
      state: 'Sharjah',
      country: 'UAE',
      countryCode: 'AE',
    },
    isDefault: false,
    isActive: true,
    capacity: 3000,
    utilizationPercent: 25,
    createdAt: '2024-01-10T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
];

const mockStock: Stock[] = [
  {
    id: 'stk-001',
    product: { id: 'p-001', sku: 'IPH-15P-128', name: 'iPhone 15 Pro 128GB', nameAr: 'آيفون 15 برو 128 جيجا' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 150,
    reservedQuantity: 30,
    availableQuantity: 120,
    minStockLevel: 50,
    maxStockLevel: 500,
    status: 'normal',
    averageCost: 6800,
    totalValue: 1020000,
    lastStockCheck: '2024-01-15',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'stk-002',
    product: { id: 'p-002', sku: 'SAM-S24-256', name: 'Samsung Galaxy S24 256GB', nameAr: 'سامسونج جالكسي S24 256 جيجا' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 85,
    reservedQuantity: 10,
    availableQuantity: 75,
    minStockLevel: 40,
    maxStockLevel: 300,
    status: 'normal',
    averageCost: 3200,
    totalValue: 272000,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'stk-003',
    product: { id: 'p-003', sku: 'USB-C-CABLE', name: 'USB-C Fast Charging Cable', nameAr: 'كابل شحن سريع USB-C' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 45,
    reservedQuantity: 5,
    availableQuantity: 40,
    minStockLevel: 50,
    status: 'low',
    averageCost: 15,
    totalValue: 675,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'stk-004',
    product: { id: 'p-004', sku: 'AIRPODS-PRO2', name: 'AirPods Pro 2nd Gen', nameAr: 'إيربودز برو الجيل الثاني' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 0,
    reservedQuantity: 0,
    availableQuantity: 0,
    minStockLevel: 30,
    status: 'out_of_stock',
    averageCost: 450,
    totalValue: 0,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'stk-005',
    product: { id: 'p-005', sku: 'MB-AIR-M3', name: 'MacBook Air M3', nameAr: 'ماك بوك إير M3' },
    warehouse: { id: 'wh-002', code: 'WH-AUH', name: 'Abu Dhabi Branch', nameAr: 'فرع أبوظبي' },
    quantity: 25,
    reservedQuantity: 5,
    availableQuantity: 20,
    minStockLevel: 10,
    status: 'normal',
    averageCost: 8200,
    totalValue: 205000,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'stk-006',
    product: { id: 'p-006', sku: 'SCR-PROTECT', name: 'Screen Protector Pack', nameAr: 'حزمة حماية الشاشة' },
    warehouse: { id: 'wh-002', code: 'WH-AUH', name: 'Abu Dhabi Branch', nameAr: 'فرع أبوظبي' },
    quantity: 18,
    reservedQuantity: 3,
    availableQuantity: 15,
    minStockLevel: 60,
    status: 'low',
    averageCost: 8,
    totalValue: 144,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'stk-007',
    product: { id: 'p-007', sku: 'WIRELESS-CHG', name: 'Wireless Charger 15W', nameAr: 'شاحن لاسلكي 15 واط' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 200,
    reservedQuantity: 20,
    availableQuantity: 180,
    minStockLevel: 30,
    maxStockLevel: 150,
    status: 'overstock',
    averageCost: 35,
    totalValue: 7000,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
  {
    id: 'stk-008',
    product: { id: 'p-008', sku: 'CASE-IPH15', name: 'iPhone 15 Silicone Case', nameAr: 'غطاء سيليكون آيفون 15' },
    warehouse: { id: 'wh-003', code: 'WH-SHJ', name: 'Sharjah Transit', nameAr: 'ترانزيت الشارقة' },
    quantity: 12,
    reservedQuantity: 2,
    availableQuantity: 10,
    minStockLevel: 40,
    status: 'low',
    averageCost: 25,
    totalValue: 300,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-15T00:00:00Z',
  },
];

const mockMovements: StockMovement[] = [
  {
    id: 'mv-001',
    type: 'in',
    referenceType: 'purchase_order',
    referenceId: 'po-001',
    referenceNumber: 'PO-2024-001',
    product: { id: 'p-001', sku: 'IPH-15P-128', name: 'iPhone 15 Pro 128GB', nameAr: 'آيفون 15 برو 128 جيجا' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 50,
    quantityBefore: 100,
    quantityAfter: 150,
    unitCost: 6800,
    totalValue: 340000,
    notes: 'Purchase order received',
    createdBy: { id: 'u-001', name: 'Admin User', email: 'admin@bazaarflow.com' },
    createdAt: '2024-01-15T10:30:00Z',
  },
  {
    id: 'mv-002',
    type: 'transfer',
    referenceType: 'transfer',
    referenceId: 'tr-001',
    referenceNumber: 'TR-2024-001',
    product: { id: 'p-005', sku: 'MB-AIR-M3', name: 'MacBook Air M3', nameAr: 'ماك بوك إير M3' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    toWarehouse: { id: 'wh-002', code: 'WH-AUH', name: 'Abu Dhabi Branch', nameAr: 'فرع أبوظبي' },
    quantity: 10,
    quantityBefore: 35,
    quantityAfter: 25,
    unitCost: 8200,
    totalValue: 82000,
    notes: 'Transfer to Abu Dhabi branch',
    createdBy: { id: 'u-001', name: 'Admin User', email: 'admin@bazaarflow.com' },
    createdAt: '2024-01-14T14:20:00Z',
  },
  {
    id: 'mv-003',
    type: 'adjustment',
    referenceType: 'adjustment',
    referenceId: 'adj-001',
    referenceNumber: 'ADJ-2024-001',
    product: { id: 'p-003', sku: 'USB-C-CABLE', name: 'USB-C Fast Charging Cable', nameAr: 'كابل شحن سريع USB-C' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 5,
    quantityBefore: 50,
    quantityAfter: 45,
    unitCost: 15,
    totalValue: 75,
    notes: 'Damaged items removed during stock check',
    reasonCode: 'damage',
    createdBy: { id: 'u-001', name: 'Admin User', email: 'admin@bazaarflow.com' },
    createdAt: '2024-01-13T09:15:00Z',
  },
  {
    id: 'mv-004',
    type: 'out',
    referenceType: 'sales_order',
    referenceId: 'so-001',
    referenceNumber: 'SO-2024-045',
    product: { id: 'p-001', sku: 'IPH-15P-128', name: 'iPhone 15 Pro 128GB', nameAr: 'آيفون 15 برو 128 جيجا' },
    warehouse: { id: 'wh-001', code: 'WH-DXB', name: 'Dubai Main Warehouse', nameAr: 'المستودع الرئيسي دبي' },
    quantity: 3,
    quantityBefore: 153,
    quantityAfter: 150,
    unitCost: 6800,
    totalValue: 20400,
    notes: 'Sales order fulfilled',
    createdBy: { id: 'u-001', name: 'Admin User', email: 'admin@bazaarflow.com' },
    createdAt: '2024-01-12T16:45:00Z',
  },
];

// ============================================================================
// useWarehouses Hook
// ============================================================================

export function useWarehouses() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>(mockWarehouses);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWarehouses();
      setWarehouses(data);
    } catch {
      // Use mock data as fallback
      setWarehouses(mockWarehouses);
    } finally {
      setLoading(false);
    }
  }, []);

  const add = useCallback(async (data: WarehouseCreateDTO) => {
    try {
      const created = await createWarehouse(data);
      setWarehouses((prev) => [...prev, created]);
      return created;
    } catch {
      // Mock creation
      const newWarehouse: Warehouse = {
        id: `wh-${Date.now()}`,
        code: data.code,
        name: data.name,
        nameAr: data.nameAr,
        type: data.type,
        address: data.address,
        contact: data.contact,
        isDefault: data.isDefault ?? false,
        isActive: true,
        capacity: data.capacity,
        managerId: data.managerId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setWarehouses((prev) => [...prev, newWarehouse]);
      return newWarehouse;
    }
  }, []);

  const update = useCallback(async (id: string, data: WarehouseUpdateDTO) => {
    try {
      const updated = await updateWarehouse(id, data);
      setWarehouses((prev) => prev.map((w) => (w.id === id ? updated : w)));
      return updated;
    } catch {
      setWarehouses((prev) =>
        prev.map((w) =>
          w.id === id ? { ...w, ...data, updatedAt: new Date().toISOString() } : w
        )
      );
      return warehouses.find((w) => w.id === id);
    }
  }, [warehouses]);

  return { warehouses, loading, error, load, add, update };
}

// ============================================================================
// useStock Hook
// ============================================================================

export function useStock() {
  const [stockList, setStockList] = useState<Stock[]>(mockStock);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (params?: StockQueryParams) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchStockList(params);
      setStockList(result.data);
    } catch {
      // Use mock data with client-side filtering
      let filtered = [...mockStock];
      if (params?.warehouseId) {
        filtered = filtered.filter((s) => s.warehouse.id === params.warehouseId);
      }
      if (params?.status) {
        const statuses = Array.isArray(params.status) ? params.status : [params.status];
        filtered = filtered.filter((s) => statuses.includes(s.status));
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        filtered = filtered.filter(
          (s) =>
            s.product.name.toLowerCase().includes(q) ||
            s.product.sku.toLowerCase().includes(q) ||
            s.product.nameAr.includes(q)
        );
      }
      setStockList(filtered);
    } finally {
      setLoading(false);
    }
  }, []);

  return { stockList, loading, error, load };
}

// ============================================================================
// useStockMovements Hook
// ============================================================================

export function useStockMovements() {
  const [movements, setMovements] = useState<StockMovement[]>(mockMovements);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchStockMovements();
      setMovements(result.data);
    } catch {
      setMovements(mockMovements);
    } finally {
      setLoading(false);
    }
  }, []);

  const transfer = useCallback(async (data: StockTransferCreateDTO) => {
    try {
      const movement = await createStockTransfer(data);
      setMovements((prev) => [movement, ...prev]);
      return movement;
    } catch {
      // Mock transfer
      const fromWh = mockWarehouses.find((w) => w.id === data.fromWarehouseId);
      const toWh = mockWarehouses.find((w) => w.id === data.toWarehouseId);
      const product = mockStock.find((s) => s.product.id === data.items[0]?.productId)?.product;
      if (!fromWh || !toWh || !product) return null;

      const movement: StockMovement = {
        id: `mv-${Date.now()}`,
        type: 'transfer',
        referenceType: 'transfer',
        referenceId: `tr-${Date.now()}`,
        referenceNumber: `TR-2024-${String(Date.now()).slice(-3)}`,
        product,
        warehouse: { id: fromWh.id, code: fromWh.code, name: fromWh.name, nameAr: fromWh.nameAr },
        toWarehouse: { id: toWh.id, code: toWh.code, name: toWh.name, nameAr: toWh.nameAr },
        quantity: data.items[0]?.quantity ?? 0,
        quantityBefore: 0,
        quantityAfter: 0,
        notes: data.notes,
        createdBy: { id: 'u-001', name: 'Admin User', email: 'admin@bazaarflow.com' },
        createdAt: new Date().toISOString(),
      };
      setMovements((prev) => [movement, ...prev]);
      return movement;
    }
  }, []);

  const adjust = useCallback(async (data: StockAdjustmentCreateDTO) => {
    try {
      const movement = await createStockAdjustment(data);
      setMovements((prev) => [movement, ...prev]);
      return movement;
    } catch {
      // Mock adjustment
      const warehouse = mockWarehouses.find((w) => w.id === data.warehouseId);
      const product = mockStock.find((s) => s.product.id === data.items[0]?.productId)?.product;
      if (!warehouse || !product) return null;

      const item = data.items[0];
      const movement: StockMovement = {
        id: `mv-${Date.now()}`,
        type: 'adjustment',
        referenceType: 'adjustment',
        referenceId: `adj-${Date.now()}`,
        referenceNumber: `ADJ-2024-${String(Date.now()).slice(-3)}`,
        product,
        warehouse: { id: warehouse.id, code: warehouse.code, name: warehouse.name, nameAr: warehouse.nameAr },
        quantity: Math.abs((item?.countedQuantity ?? 0) - (item?.systemQuantity ?? 0)),
        quantityBefore: item?.systemQuantity ?? 0,
        quantityAfter: item?.countedQuantity ?? 0,
        notes: `${data.notes} - ${item?.reason}`,
        reasonCode: data.adjustmentType,
        createdBy: { id: 'u-001', name: 'Admin User', email: 'admin@bazaarflow.com' },
        createdAt: new Date().toISOString(),
      };
      setMovements((prev) => [movement, ...prev]);
      return movement;
    }
  }, []);

  return { movements, loading, error, load, transfer, adjust };
}
