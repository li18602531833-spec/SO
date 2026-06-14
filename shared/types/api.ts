/**
 * API Request/Response Types for BazaarFlow
 * Middle East Multi-language ERP System
 */

// ============================================================================
// Import shared types from other modules
// ============================================================================

import type { Money, CurrencyCode } from './currency';
import type { VatRegion, VatRate } from './vat';
import type { Locale } from './i18n';
import type { Warehouse, WarehouseType } from './inventory';

// ============================================================================
// Common Types
// ============================================================================

/**
 * Pagination parameters for list endpoints
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

/**
 * Generic API response wrapper
 */
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: ApiError[];
  timestamp: string;
  requestId: string;
}

/**
 * API Error details
 */
export interface ApiError {
  field?: string;
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Request headers for authenticated endpoints
 */
export interface AuthenticatedHeaders {
  Authorization: string;
  'X-Timezone'?: string;
  'X-Locale'?: string;
  'X-Currency'?: string;
}

// ============================================================================
// Authentication Types
// ============================================================================

/**
 * User login request
 */
export interface LoginRequest {
  email: string;
  password: string;
  deviceId?: string;
  deviceName?: string;
}

/**
 * User login response
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
  user: User;
}

/**
 * Token refresh request
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * Token refresh response
 */
export interface RefreshTokenResponse {
  accessToken: string;
  expiresIn: number;
}

/**
 * User registration request
 */
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone?: string;
  locale?: Locale;
  companyName?: string;
  vatNumber?: string;
}

/**
 * User response (without sensitive data)
 */
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  locale: Locale;
  role: UserRole;
  companyId: string;
  company?: Company;
  permissions: Permission[];
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
  isActive: boolean;
}

/**
 * User roles in the system
 */
export type UserRole =
  | 'super_admin'
  | 'company_admin'
  | 'warehouse_manager'
  | 'accountant'
  | 'sales'
  | 'purchaser'
  | 'viewer';

/**
 * Permission definition
 */
export interface Permission {
  resource: string;
  actions: ('create' | 'read' | 'update' | 'delete' | 'approve')[];
}

/**
 * Company/Organization
 */
export interface Company {
  id: string;
  name: string;
  nameAr: string;
  registrationNumber?: string;
  vatNumber?: string;
  vatRegion: VatRegion;
  address: Address;
  contact: Contact;
  defaultCurrency: CurrencyCode;
  enabledCurrencies: CurrencyCode[];
  logo?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Address structure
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
 * Contact information
 */
export interface Contact {
  phone: string;
  mobile?: string;
  email: string;
  website?: string;
}

// ============================================================================
// Product Types
// ============================================================================

/**
 * Product entity
 */
export interface Product {
  id: string;
  sku: string;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  category: ProductCategory;
  brand?: string;
  barcode?: string;
  images: string[];
  unit: ProductUnit;
  costPrice: Money;
  sellingPrice: Money;
  wholesalePrice?: Money;
  minStockLevel: number;
  maxStockLevel?: number;
  weight?: number;
  dimensions?: Dimensions;
  attributes: ProductAttribute[];
  isActive: boolean;
  trackInventory: boolean;
  taxCode: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Product category
 */
export interface ProductCategory {
  id: string;
  name: string;
  nameAr: string;
  parentId?: string;
  level: number;
  path: string;
  isActive: boolean;
}

/**
 * Product unit types
 */
export type ProductUnit =
  | 'piece'
  | 'kg'
  | 'g'
  | 'liter'
  | 'ml'
  | 'meter'
  | 'cm'
  | 'box'
  | 'pack'
  | 'dozen'
  | 'set';

/**
 * Product dimension
 */
export interface Dimensions {
  length: number;
  width: number;
  height: number;
  unit: 'cm' | 'inch';
}

/**
 * Product attribute (e.g., color, size)
 */
export interface ProductAttribute {
  name: string;
  nameAr: string;
  value: string;
  valueAr?: string;
}

/**
 * Product create DTO
 */
export interface ProductCreateDTO {
  sku: string;
  name: string;
  nameAr: string;
  description?: string;
  descriptionAr?: string;
  categoryId: string;
  brand?: string;
  barcode?: string;
  images?: string[];
  unit: ProductUnit;
  costPrice: MoneyDTO;
  sellingPrice: MoneyDTO;
  wholesalePrice?: MoneyDTO;
  minStockLevel: number;
  maxStockLevel?: number;
  weight?: number;
  dimensions?: Dimensions;
  attributes?: ProductAttribute[];
  trackInventory: boolean;
  taxCode?: string;
}

/**
 * Product update DTO (all fields optional)
 */
export interface ProductUpdateDTO {
  sku?: string;
  name?: string;
  nameAr?: string;
  description?: string;
  descriptionAr?: string;
  categoryId?: string;
  brand?: string;
  barcode?: string;
  images?: string[];
  unit?: ProductUnit;
  costPrice?: MoneyDTO;
  sellingPrice?: MoneyDTO;
  wholesalePrice?: MoneyDTO;
  minStockLevel?: number;
  maxStockLevel?: number;
  weight?: number;
  dimensions?: Dimensions;
  attributes?: ProductAttribute[];
  isActive?: boolean;
  trackInventory?: boolean;
  taxCode?: string;
}

/**
 * Money DTO for requests (without currency validation)
 */
export interface MoneyDTO {
  amount: number;
  currency: CurrencyCode;
}

// ============================================================================
// Purchase Order Types
// ============================================================================

/**
 * Purchase order entity
 */
export interface PurchaseOrder {
  id: string;
  orderNumber: string;
  supplier: Supplier;
  status: PurchaseOrderStatus;
  items: PurchaseOrderItem[];
  subtotal: Money;
  discountAmount: Money;
  discountPercent?: number;
  vatAmount: Money;
  vatRate: VatRate;
  total: Money;
  secondarySubtotal?: Money;
  secondaryVatAmount?: Money;
  secondaryTotal?: Money;
  exchangeRate: number;
  baseCurrency: CurrencyCode;
  secondaryCurrency?: CurrencyCode;
  notes?: string;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  warehouse: Warehouse;
  attachments?: Attachment[];
  createdBy: User;
  approvedBy?: User;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
}

/**
 * Purchase order status
 */
export type PurchaseOrderStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'sent'
  | 'confirmed'
  | 'partially_received'
  | 'received'
  | 'cancelled';

/**
 * Purchase order item
 */
export interface PurchaseOrderItem {
  id: string;
  product: Product;
  quantity: number;
  receivedQuantity: number;
  unitCost: Money;
  secondaryUnitCost?: Money;
  discountPercent?: number;
  discountAmount: Money;
  subtotal: Money;
  secondarySubtotal?: Money;
  vatAmount: Money;
  vatRate: VatRate;
  total: Money;
  secondaryTotal?: Money;
  notes?: string;
}

/**
 * Purchase order create DTO
 */
export interface PurchaseOrderCreateDTO {
  supplierId: string;
  warehouseId: string;
  expectedDeliveryDate?: string;
  notes?: string;
  baseCurrency: CurrencyCode;
  secondaryCurrency?: CurrencyCode;
  vatRate: VatRate;
  discountPercent?: number;
  items: PurchaseOrderItemCreateDTO[];
}

/**
 * Purchase order item create DTO
 */
export interface PurchaseOrderItemCreateDTO {
  productId: string;
  quantity: number;
  unitCost: MoneyDTO;
  secondaryUnitCost?: MoneyDTO;
  discountPercent?: number;
  vatRate: VatRate;
  notes?: string;
}

// ============================================================================
// Sales Order Types
// ============================================================================

/**
 * Sales order entity
 */
export interface SalesOrder {
  id: string;
  orderNumber: string;
  customer: Customer;
  status: SalesOrderStatus;
  items: SalesOrderItem[];
  subtotal: Money;
  discountAmount: Money;
  discountPercent?: number;
  vatAmount: Money;
  vatRate: VatRate;
  total: Money;
  secondarySubtotal?: Money;
  secondaryVatAmount?: Money;
  secondaryTotal?: Money;
  exchangeRate: number;
  baseCurrency: CurrencyCode;
  secondaryCurrency?: CurrencyCode;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAmount: Money;
  dueAmount: Money;
  notes?: string;
  deliveryAddress?: Address;
  warehouse: Warehouse;
  salesPerson?: User;
  attachments?: Attachment[];
  invoiceId?: string;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

/**
 * Sales order status
 */
export type SalesOrderStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'completed'
  | 'cancelled'
  | 'returned';

/**
 * Payment method
 */
export type PaymentMethod =
  | 'cash'
  | 'bank_transfer'
  | 'credit_card'
  | 'check'
  | 'online'
  | 'installment';

/**
 * Payment status
 */
export type PaymentStatus = 'pending' | 'partial' | 'paid' | 'overdue' | 'refunded';

/**
 * Sales order item
 */
export interface SalesOrderItem {
  id: string;
  product: Product;
  quantity: number;
  unitPrice: Money;
  secondaryUnitPrice?: Money;
  discountPercent?: number;
  discountAmount: Money;
  subtotal: Money;
  secondarySubtotal?: Money;
  vatAmount: Money;
  vatRate: VatRate;
  total: Money;
  secondaryTotal?: Money;
  notes?: string;
}

/**
 * Sales order create DTO
 */
export interface SalesOrderCreateDTO {
  customerId: string;
  warehouseId: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  notes?: string;
  deliveryAddress?: Address;
  salesPersonId?: string;
  baseCurrency: CurrencyCode;
  secondaryCurrency?: CurrencyCode;
  vatRate: VatRate;
  discountPercent?: number;
  items: SalesOrderItemCreateDTO[];
}

/**
 * Sales order item create DTO
 */
export interface SalesOrderItemCreateDTO {
  productId: string;
  quantity: number;
  unitPrice: MoneyDTO;
  secondaryUnitPrice?: MoneyDTO;
  discountPercent?: number;
  vatRate: VatRate;
  notes?: string;
}

// ============================================================================
// Stock/Inventory Types
// ============================================================================

/**
 * Stock record for a product at a warehouse
 */
export interface Stock {
  id: string;
  product: Product;
  warehouse: Warehouse;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  minStockLevel: number;
  maxStockLevel?: number;
  status: StockStatus;
  lastStockCheck?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Stock status indicator
 */
export type StockStatus = 'normal' | 'low' | 'out_of_stock' | 'overstock';

/**
 * Stock movement record
 */
export interface StockMovement {
  id: string;
  type: StockMovementType;
  referenceType: 'purchase_order' | 'sales_order' | 'adjustment' | 'transfer' | 'return';
  referenceId: string;
  referenceNumber?: string;
  product: Product;
  warehouse: Warehouse;
  toWarehouse?: Warehouse;
  quantity: number;
  quantityBefore: number;
  quantityAfter: number;
  unitCost?: Money;
  notes?: string;
  createdBy: User;
  createdAt: string;
}

/**
 * Stock movement types
 */
export type StockMovementType = 'in' | 'out' | 'transfer' | 'adjustment' | 'return';

/**
 * Stock transfer request
 */
export interface StockTransferDTO {
  fromWarehouseId: string;
  toWarehouseId: string;
  productId: string;
  quantity: number;
  notes?: string;
}

/**
 * Stock adjustment request
 */
export interface StockAdjustmentDTO {
  warehouseId: string;
  productId: string;
  newQuantity: number;
  reason: string;
  notes?: string;
}

// ============================================================================
// Invoice Types
// ============================================================================

/**
 * Invoice entity
 */
export interface Invoice {
  id: string;
  invoiceNumber: string;
  invoiceType: InvoiceType;
  status: InvoiceStatus;
  relatedDocumentType?: 'sales_order' | 'purchase_order';
  relatedDocumentId?: string;
  customer?: Customer;
  supplier?: Supplier;
  company: Company;
  items: InvoiceItem[];
  subtotal: Money;
  discountAmount: Money;
  discountPercent?: number;
  vatAmount: Money;
  vatRate: VatRate;
  total: Money;
  amountInWords?: string;
  amountInWordsAr?: string;
  currency: CurrencyCode;
  paymentMethod?: PaymentMethod;
  paymentStatus: PaymentStatus;
  paidAmount: Money;
  dueAmount: Money;
  dueDate?: string;
  notes?: string;
  vatBreakdown: VatBreakdownItem[];
  zatcaData?: ZatcaInvoiceData;
  qrCode?: string;
  pdfUrl?: string;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

/**
 * Invoice type
 */
export type InvoiceType = 'standard' | 'simplified' | 'credit_note' | 'debit_note';

/**
 * Invoice status
 */
export type InvoiceStatus = 'draft' | 'issued' | 'sent' | 'paid' | 'cancelled' | 'voided';

/**
 * Invoice item
 */
export interface InvoiceItem {
  id: string;
  product?: Product;
  description: string;
  descriptionAr?: string;
  quantity: number;
  unitPrice: Money;
  discountPercent?: number;
  discountAmount: Money;
  subtotal: Money;
  vatRate: VatRate;
  vatAmount: Money;
  total: Money;
}

/**
 * VAT breakdown item for invoice
 */
export interface VatBreakdownItem {
  rate: VatRate;
  taxableAmount: Money;
  taxAmount: Money;
}

/**
 * ZATCA compliance data for Saudi Arabia invoices
 */
export interface ZatcaInvoiceData {
  invoiceHash: string;
  previousInvoiceHash?: string;
  invoiceTimestamp: string;
  productionCertificateId?: string;
  csr?: string;
  signature?: string;
  symmetricSignature?: string;
  signatureUUID?: string;
  complianceRequestId?: string;
  clearanceRequestId?: string;
  clearanceStatus?: string;
}

/**
 * Invoice create DTO
 */
export interface InvoiceCreateDTO {
  invoiceType: InvoiceType;
  relatedDocumentType?: 'sales_order' | 'purchase_order';
  relatedDocumentId?: string;
  customerId?: string;
  supplierId?: string;
  vatRate: VatRate;
  paymentMethod?: PaymentMethod;
  dueDate?: string;
  notes?: string;
  discountPercent?: number;
  items: InvoiceItemCreateDTO[];
}

/**
 * Invoice item create DTO
 */
export interface InvoiceItemCreateDTO {
  productId?: string;
  description: string;
  descriptionAr?: string;
  quantity: number;
  unitPrice: MoneyDTO;
  discountPercent?: number;
  vatRate: VatRate;
}

// ============================================================================
// Customer & Supplier Types
// ============================================================================

/**
 * Customer entity
 */
export interface Customer {
  id: string;
  customerNumber: string;
  type: CustomerType;
  name: string;
  nameAr?: string;
  email?: string;
  phone: string;
  mobile?: string;
  address?: Address;
  vatNumber?: string;
  creditLimit?: Money;
  currentBalance: Money;
  paymentTerms?: number;
  priceLevel?: PriceLevel;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Customer type
 */
export type CustomerType = 'individual' | 'company' | 'government' | 'tax_free';

/**
 * Price level for customers
 */
export type PriceLevel = 'retail' | 'wholesale' | 'special';

/**
 * Supplier entity
 */
export interface Supplier {
  id: string;
  supplierNumber: string;
  name: string;
  nameAr?: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  mobile?: string;
  address?: Address;
  vatNumber?: string;
  crNumber?: string;
  bankDetails?: BankDetails;
  paymentTerms?: number;
  currentBalance: Money;
  isActive: boolean;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Bank details
 */
export interface BankDetails {
  bankName: string;
  bankNameAr?: string;
  accountName: string;
  accountNumber: string;
  iban?: string;
  swiftCode?: string;
}

/**
 * Customer create DTO
 */
export interface CustomerCreateDTO {
  type: CustomerType;
  name: string;
  nameAr?: string;
  email?: string;
  phone: string;
  mobile?: string;
  address?: Address;
  vatNumber?: string;
  creditLimit?: MoneyDTO;
  paymentTerms?: number;
  priceLevel?: PriceLevel;
  notes?: string;
}

/**
 * Supplier create DTO
 */
export interface SupplierCreateDTO {
  name: string;
  nameAr?: string;
  contactPerson?: string;
  email?: string;
  phone: string;
  mobile?: string;
  address?: Address;
  vatNumber?: string;
  crNumber?: string;
  bankDetails?: BankDetails;
  paymentTerms?: number;
  notes?: string;
}

// ============================================================================
// Exchange Rate Types
// ============================================================================

/**
 * Exchange rate entity
 */
export interface ExchangeRate {
  id: string;
  baseCurrency: CurrencyCode;
  targetCurrency: CurrencyCode;
  rate: number;
  inverseRate: number;
  effectiveDate: string;
  expiryDate?: string;
  source: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * Currency code enum
 */
export type CurrencyCode = 'CNY' | 'AED' | 'USD' | 'SAR';

/**
 * Get latest exchange rates response
 */
export interface ExchangeRateResponse {
  base: CurrencyCode;
  rates: Record<CurrencyCode, number>;
  lastUpdate: string;
  source: string;
}

// ============================================================================
// Warehouse Types (imported from inventory.ts)
// ============================================================================

// Warehouse and WarehouseType are imported from './inventory'
// The inventory module provides richer type definitions including 'virtual' warehouse type

// ============================================================================
// Attachment Types
// ============================================================================

/**
 * File attachment
 */
export interface Attachment {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  uploadedBy: User;
  createdAt: string;
}

// ============================================================================
// Report Types
// ============================================================================

/**
 * Sales report parameters
 */
export interface SalesReportParams {
  startDate: string;
  endDate: string;
  customerId?: string;
  warehouseId?: string;
  salesPersonId?: string;
  groupBy?: 'day' | 'week' | 'month' | 'product' | 'customer' | 'category';
}

/**
 * Sales summary
 */
export interface SalesSummary {
  totalSales: Money;
  totalOrders: number;
  totalItems: number;
  averageOrderValue: Money;
  topProducts: ProductSalesSummary[];
  topCustomers: CustomerSalesSummary[];
  salesByPaymentMethod: Record<PaymentMethod, Money>;
  salesTrend: DailySales[];
}

/**
 * Product sales summary
 */
export interface ProductSalesSummary {
  product: Product;
  quantity: number;
  revenue: Money;
  profit: Money;
}

/**
 * Customer sales summary
 */
export interface CustomerSalesSummary {
  customer: Customer;
  totalOrders: number;
  revenue: Money;
}

/**
 * Daily sales data point
 */
export interface DailySales {
  date: string;
  totalSales: Money;
  orderCount: number;
}

/**
 * Inventory report parameters
 */
export interface InventoryReportParams {
  warehouseId?: string;
  categoryId?: string;
  stockStatus?: StockStatus;
  includeZeroStock?: boolean;
}

/**
 * Inventory summary
 */
export interface InventorySummary {
  totalProducts: number;
  totalValue: Money;
  lowStockProducts: ProductStock[];
  outOfStockProducts: ProductStock[];
  overstockProducts: ProductStock[];
  stockMovementSummary: {
    type: StockMovementType;
    count: number;
    totalQuantity: number;
  }[];
}

/**
 * Product stock info
 */
export interface ProductStock {
  product: Product;
  warehouse: Warehouse;
  quantity: number;
  availableQuantity: number;
  status: StockStatus;
}

/**
 * Profit & Loss report
 */
export interface ProfitLossReport {
  period: {
    startDate: string;
    endDate: string;
  };
  revenue: Money;
  costOfGoodsSold: Money;
  grossProfit: Money;
  grossMargin: number;
  operatingExpenses: Money;
  netProfit: Money;
  netMargin: number;
  breakdown: {
    category: string;
    amount: Money;
    percentage: number;
  }[];
}
