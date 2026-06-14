/**
 * Inventory Types for BazaarFlow
 * Middle East Multi-language ERP System
 */

// ============================================================================
// Stock Status Types
// ============================================================================

/**
 * Stock status indicator
 */
export type StockStatus = 'normal' | 'low' | 'out_of_stock' | 'overstock';

/**
 * Stock status metadata
 */
export interface StockStatusInfo {
  status: StockStatus;
  name: string;
  nameAr: string;
  color: string;
  icon: string;
  description: string;
  descriptionAr: string;
}

/**
 * Stock status registry
 */
export const STOCK_STATUS_REGISTRY: Record<StockStatus, StockStatusInfo> = {
  normal: {
    status: 'normal',
    name: 'Normal',
    nameAr: 'عادي',
    color: '#22c55e', // green
    icon: 'check-circle',
    description: 'Stock level is within normal range',
    descriptionAr: 'مستوى المخزون ضمن النطاق الطبيعي',
  },
  low: {
    status: 'low',
    name: 'Low Stock',
    nameAr: 'مخزون منخفض',
    color: '#f59e0b', // amber
    icon: 'alert-triangle',
    description: 'Stock level is below minimum threshold',
    descriptionAr: 'مستوى المخزون أقل من الحد الأدنى',
  },
  out_of_stock: {
    status: 'out_of_stock',
    name: 'Out of Stock',
    nameAr: 'نفاد المخزون',
    color: '#ef4444', // red
    icon: 'x-circle',
    description: 'Product is out of stock',
    descriptionAr: 'المنتج غير متوفر في المخزون',
  },
  overstock: {
    status: 'overstock',
    name: 'Overstock',
    nameAr: 'زيادة المخزون',
    color: '#8b5cf6', // purple
    icon: 'arrow-up-circle',
    description: 'Stock level exceeds maximum threshold',
    descriptionAr: 'مستوى المخزون يتجاوز الحد الأقصى',
  },
};

// ============================================================================
// Stock Movement Types
// ============================================================================

/**
 * Stock movement types
 */
export type StockMovementType = 'in' | 'out' | 'transfer' | 'adjustment' | 'return' | 'damage' | 'theft' | 'expiry';

/**
 * Stock movement type metadata
 */
export interface StockMovementTypeInfo {
  type: StockMovementType;
  name: string;
  nameAr: string;
  icon: string;
  /** Movement direction: positive (adds stock) or negative (removes stock) */
  direction: 'in' | 'out' | 'transfer';
  requiresReason: boolean;
  affectsStock: boolean;
}

/**
 * Stock movement type registry
 */
export const STOCK_MOVEMENT_TYPE_REGISTRY: Record<StockMovementType, StockMovementTypeInfo> = {
  in: {
    type: 'in',
    name: 'Stock In',
    nameAr: 'وارد',
    icon: 'arrow-down-circle',
    direction: 'in',
    requiresReason: false,
    affectsStock: true,
  },
  out: {
    type: 'out',
    name: 'Stock Out',
    nameAr: 'صادر',
    icon: 'arrow-up-circle',
    direction: 'out',
    requiresReason: false,
    affectsStock: true,
  },
  transfer: {
    type: 'transfer',
    name: 'Transfer',
    nameAr: 'نقل',
    icon: 'arrow-right-left',
    direction: 'transfer',
    requiresReason: false,
    affectsStock: true,
  },
  adjustment: {
    type: 'adjustment',
    name: 'Adjustment',
    nameAr: 'تعديل',
    icon: 'sliders-horizontal',
    direction: 'out', // can be in or out
    requiresReason: true,
    affectsStock: true,
  },
  return: {
    type: 'return',
    name: 'Return',
    nameAr: 'مرتجعات',
    icon: 'rotate-ccw',
    direction: 'in',
    requiresReason: true,
    affectsStock: true,
  },
  damage: {
    type: 'damage',
    name: 'Damage',
    nameAr: 'تلف',
    icon: 'alert-octagon',
    direction: 'out',
    requiresReason: true,
    affectsStock: true,
  },
  theft: {
    type: 'theft',
    name: 'Theft/Loss',
    nameAr: 'سرقة/فقدان',
    icon: 'shield-alert',
    direction: 'out',
    requiresReason: true,
    affectsStock: true,
  },
  expiry: {
    type: 'expiry',
    name: 'Expiry',
    nameAr: 'انتهاء الصلاحية',
    icon: 'clock',
    direction: 'out',
    requiresReason: false,
    affectsStock: true,
  },
};

// ============================================================================
// Warehouse Types
// ============================================================================

/**
 * Warehouse type
 */
export type WarehouseType = 'main' | 'branch' | 'transit' | 'consignment' | 'virtual';

/**
 * Warehouse type metadata
 */
export interface WarehouseTypeInfo {
  type: WarehouseType;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  icon: string;
  allowsNegativeStock: boolean;
  isDefaultAllowed: boolean;
}

/**
 * Warehouse type registry
 */
export const WAREHOUSE_TYPE_REGISTRY: Record<WarehouseType, WarehouseTypeInfo> = {
  main: {
    type: 'main',
    name: 'Main Warehouse',
    nameAr: 'المستودع الرئيسي',
    description: 'Primary storage facility',
    descriptionAr: 'مرفق التخزين الأساسي',
    icon: 'warehouse',
    allowsNegativeStock: false,
    isDefaultAllowed: true,
  },
  branch: {
    type: 'branch',
    name: 'Branch Storage',
    nameAr: 'مخزون الفرع',
    description: 'Storage at branch locations',
    descriptionAr: 'التخزين في فروع المواقع',
    icon: 'store',
    allowsNegativeStock: false,
    isDefaultAllowed: false,
  },
  transit: {
    type: 'transit',
    name: 'In Transit',
    nameAr: 'في الطريق',
    description: 'Goods in transit between warehouses',
    descriptionAr: 'البضائع في الطريق بين المستودعات',
    icon: 'truck',
    allowsNegativeStock: true,
    isDefaultAllowed: false,
  },
  consignment: {
    type: 'consignment',
    name: 'Consignment',
    nameAr: 'ضمان',
    description: 'Consignment stock at customer location',
    descriptionAr: 'مخزون الضمان في موقع العميل',
    icon: 'package',
    allowsNegativeStock: false,
    isDefaultAllowed: false,
  },
  virtual: {
    type: 'virtual',
    name: 'Virtual',
    nameAr: 'افتراضي',
    description: 'Virtual warehouse for aggregations',
    descriptionAr: 'مستودع افتراضي للتجميع',
    icon: 'layers',
    allowsNegativeStock: true,
    isDefaultAllowed: false,
  },
};

/**
 * Warehouse entity
 */
export interface Warehouse {
  id: string;
  code: string;
  name: string;
  nameAr: string;
  type: WarehouseType;
  address: Address;
  contact?: Contact;
  /** Whether this is the default warehouse */
  isDefault: boolean;
  /** Whether warehouse is active */
  isActive: boolean;
  /** Maximum storage capacity (units) */
  capacity?: number;
  /** Current utilization percentage */
  utilizationPercent?: number;
  /** Warehouse manager user ID */
  managerId?: string;
  manager?: {
    id: string;
    name: string;
  };
  /** Operating hours */
  operatingHours?: OperatingHours;
  /** Custom fields */
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

/**
 * Operating hours for a warehouse
 */
export interface OperatingHours {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

/**
 * Daily schedule
 */
export interface DaySchedule {
  isOpen: boolean;
  openTime?: string; // HH:mm
  closeTime?: string; // HH:mm
  breaks?: { start: string; end: string }[];
}

/**
 * Address structure (shared type)
 */
export interface Address {
  street: string;
  streetAr?: string;
  city: string;
  cityAr?: string;
  state: string;
  stateAr?: string;
  country: string;
  countryCode: string;
  postalCode?: string;
  buildingNumber?: string;
  additionalNumber?: string;
}

/**
 * Contact information (shared type)
 */
export interface Contact {
  phone: string;
  mobile?: string;
  email: string;
  website?: string;
}

/**
 * Warehouse create DTO
 */
export interface WarehouseCreateDTO {
  code: string;
  name: string;
  nameAr: string;
  type: WarehouseType;
  address: Address;
  contact?: Contact;
  isDefault?: boolean;
  capacity?: number;
  managerId?: string;
  operatingHours?: OperatingHours;
  metadata?: Record<string, unknown>;
}

/**
 * Warehouse update DTO
 */
export interface WarehouseUpdateDTO {
  name?: string;
  nameAr?: string;
  type?: WarehouseType;
  address?: Address;
  contact?: Contact;
  isDefault?: boolean;
  isActive?: boolean;
  capacity?: number;
  managerId?: string;
  operatingHours?: OperatingHours;
  metadata?: Record<string, unknown>;
}

// ============================================================================
// Stock Types
// ============================================================================

/**
 * Stock record for a product at a specific warehouse
 */
export interface Stock {
  id: string;
  product: ProductRef;
  warehouse: WarehouseRef;
  /** Current quantity on hand */
  quantity: number;
  /** Quantity reserved for pending orders */
  reservedQuantity: number;
  /** Available quantity (quantity - reserved) */
  availableQuantity: number;
  /** Minimum stock level threshold */
  minStockLevel: number;
  /** Maximum stock level threshold */
  maxStockLevel?: number;
  /** Current stock status */
  status: StockStatus;
  /** Average unit cost */
  averageCost: number;
  /** Total value of stock */
  totalValue: number;
  /** Last stock check/audit date */
  lastStockCheck?: string;
  /** Location within warehouse (bin/rack/shelf) */
  location?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Minimal product reference
 */
export interface ProductRef {
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  barcode?: string;
}

/**
 * Minimal warehouse reference
 */
export interface WarehouseRef {
  id: string;
  code: string;
  name: string;
  nameAr: string;
}

/**
 * Stock create DTO
 */
export interface StockCreateDTO {
  productId: string;
  warehouseId: string;
  quantity: number;
  minStockLevel: number;
  maxStockLevel?: number;
  location?: string;
  averageCost?: number;
}

/**
 * Stock update DTO
 */
export interface StockUpdateDTO {
  minStockLevel?: number;
  maxStockLevel?: number;
  location?: string;
}

// ============================================================================
// Stock Movement Types
// ============================================================================

/**
 * Stock movement record
 */
export interface StockMovement {
  id: string;
  type: StockMovementType;
  /** Reference document type */
  referenceType: StockMovementReferenceType;
  /** Reference document ID */
  referenceId: string;
  /** Human-readable reference number */
  referenceNumber?: string;
  product: ProductRef;
  warehouse: WarehouseRef;
  /** For transfers, the destination warehouse */
  toWarehouse?: WarehouseRef;
  /** Movement quantity (always positive) */
  quantity: number;
  /** Stock quantity before this movement */
  quantityBefore: number;
  /** Stock quantity after this movement */
  quantityAfter: number;
  /** Unit cost at time of movement */
  unitCost?: number;
  /** Total value of movement */
  totalValue?: number;
  /** Notes or reason for movement */
  notes?: string;
  /** Reason code for adjustments/returns */
  reasonCode?: string;
  createdBy: UserRef;
  createdAt: string;
}

/**
 * Reference types that can generate stock movements
 */
export type StockMovementReferenceType =
  | 'purchase_order'
  | 'purchase_return'
  | 'sales_order'
  | 'sales_return'
  | 'adjustment'
  | 'transfer'
  | 'damage'
  | 'expiry'
  | 'initial_stock'
  | 'stock_opname';

/**
 * Minimal user reference
 */
export interface UserRef {
  id: string;
  name: string;
  email: string;
}

/**
 * Stock movement create DTO
 */
export interface StockMovementCreateDTO {
  type: StockMovementType;
  referenceType: StockMovementReferenceType;
  referenceId: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  unitCost?: number;
  notes?: string;
  reasonCode?: string;
}

/**
 * Stock transfer create DTO
 */
export interface StockTransferCreateDTO {
  fromWarehouseId: string;
  toWarehouseId: string;
  items: StockTransferItem[];
  notes?: string;
  referenceType?: StockMovementReferenceType;
  referenceId?: string;
}

/**
 * Stock transfer item
 */
export interface StockTransferItem {
  productId: string;
  quantity: number;
  unitCost?: number;
}

/**
 * Stock adjustment create DTO
 */
export interface StockAdjustmentCreateDTO {
  warehouseId: string;
  items: StockAdjustmentItem[];
  notes: string;
  adjustmentType: 'stock_opname' | 'correction' | 'damage' | 'expiry' | 'other';
}

/**
 * Stock adjustment item
 */
export interface StockAdjustmentItem {
  productId: string;
  /** New counted quantity */
  countedQuantity: number;
  /** System quantity (for comparison) */
  systemQuantity: number;
  /** Adjustment reason */
  reason: string;
}

// ============================================================================
// Stock Query Types
// ============================================================================

/**
 * Stock query parameters
 */
export interface StockQueryParams {
  warehouseId?: string;
  productId?: string;
  categoryId?: string;
  status?: StockStatus | StockStatus[];
  includeZeroStock?: boolean;
  lowStockThreshold?: number;
  search?: string;
}

/**
 * Stock summary for a warehouse
 */
export interface StockSummary {
  warehouse: WarehouseRef;
  totalProducts: number;
  totalQuantity: number;
  totalValue: number;
  averageValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  overstockCount: number;
  /** Value by category */
  valueByCategory: {
    categoryId: string;
    categoryName: string;
    value: number;
    percentage: number;
  }[];
  /** Value by status */
  valueByStatus: {
    status: StockStatus;
    value: number;
    percentage: number;
  }[];
}

/**
 * Low stock alert
 */
export interface StockAlert {
  id: string;
  type: 'low_stock' | 'out_of_stock' | 'overstock' | 'expiry' | ' reorder';
  product: ProductRef;
  warehouse: WarehouseRef;
  currentQuantity: number;
  threshold: number;
  /** Recommended order quantity */
  recommendedQuantity?: number;
  message: string;
  messageAr: string;
  createdAt: string;
  /** When the alert was acknowledged */
  acknowledgedAt?: string;
  acknowledgedBy?: UserRef;
}

// ============================================================================
// Stock Report Types
// ============================================================================

/**
 * Inventory valuation method
 */
export type InventoryValuationMethod = 'fifo' | 'lifo' | 'average' | 'standard';

/**
 * Inventory valuation entry
 */
export interface InventoryValuation {
  product: ProductRef;
  warehouse: WarehouseRef;
  quantity: number;
  unitCost: number;
  totalCost: number;
  valuationMethod: InventoryValuationMethod;
  /** For FIFO/LIFO: batches with costs */
  batches?: InventoryBatch[];
}

/**
 * Inventory batch (for FIFO/LIFO)
 */
export interface InventoryBatch {
  batchNumber: string;
  quantity: number;
  unitCost: number;
  receivedDate: string;
  expiryDate?: string;
}

/**
 * Stock aging analysis
 */
export interface StockAgingBucket {
  range: string;
  rangeAr: string;
  /** Days from receipt */
  daysFrom: number;
  daysTo: number;
  quantity: number;
  value: number;
  percentage: number;
}

/**
 * Stock turnover metrics
 */
export interface StockTurnoverMetrics {
  product: ProductRef;
  warehouse: WarehouseRef;
  /** Average daily sales quantity */
  avgDailySales: number;
  /** Average inventory level */
  avgInventory: number;
  /** Days of inventory on hand */
  daysOnHand: number;
  /** Inventory turnover ratio */
  turnoverRatio: number;
  /** Lead time in days */
  leadTimeDays?: number;
  /** Reorder point */
  reorderPoint?: number;
  /** Safety stock level */
  safetyStock?: number;
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Calculate stock status based on quantity and thresholds
 */
export function calculateStockStatus(
  quantity: number,
  reservedQuantity: number,
  minStockLevel: number,
  maxStockLevel?: number
): StockStatus {
  const available = quantity - reservedQuantity;

  if (available <= 0) {
    return 'out_of_stock';
  }
  if (available <= minStockLevel) {
    return 'low';
  }
  if (maxStockLevel !== undefined && available > maxStockLevel) {
    return 'overstock';
  }
  return 'normal';
}

/**
 * Get stock status info
 */
export function getStockStatusInfo(status: StockStatus): StockStatusInfo {
  return STOCK_STATUS_REGISTRY[status];
}

/**
 * Get stock movement type info
 */
export function getStockMovementTypeInfo(type: StockMovementType): StockMovementTypeInfo {
  return STOCK_MOVEMENT_TYPE_REGISTRY[type];
}

/**
 * Get warehouse type info
 */
export function getWarehouseTypeInfo(type: WarehouseType): WarehouseTypeInfo {
  return WAREHOUSE_TYPE_REGISTRY[type];
}

/**
 * Calculate available quantity
 */
export function calculateAvailableQuantity(quantity: number, reservedQuantity: number): number {
  return Math.max(0, quantity - reservedQuantity);
}

/**
 * Check if reorder is needed
 */
export function needsReorder(
  quantity: number,
  reservedQuantity: number,
  minStockLevel: number,
  avgDailySales?: number,
  leadTimeDays?: number
): boolean {
  const available = calculateAvailableQuantity(quantity, reservedQuantity);

  // Basic check: below minimum
  if (available <= minStockLevel) {
    return true;
  }

  // Advanced check: will be below minimum during lead time
  if (avgDailySales !== undefined && leadTimeDays !== undefined) {
    const projectedQuantity = available - (avgDailySales * leadTimeDays);
    if (projectedQuantity < minStockLevel) {
      return true;
    }
  }

  return false;
}

/**
 * Calculate reorder quantity
 */
export function calculateReorderQuantity(
  currentQuantity: number,
  maxStockLevel: number,
  avgDailySales: number,
  leadTimeDays: number,
  safetyStock: number = 0
): number {
  const targetQuantity = avgDailySales * (leadTimeDays * 2) + safetyStock;
  return Math.max(0, Math.min(maxStockLevel - currentQuantity, targetQuantity - currentQuantity));
}
