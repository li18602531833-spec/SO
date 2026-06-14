/**
 * VAT (Value Added Tax) Types for BazaarFlow
 * Middle East Multi-language ERP System
 * Covers UAE VAT and Saudi Arabia ZATCA compliance
 */

// ============================================================================
// VAT Region Types
// ============================================================================

/**
 * VAT regions supported by BazaarFlow
 */
export type VatRegion = 'UAE' | 'SAUDI';

/**
 * VAT region configuration
 */
export interface VatRegionConfig {
  region: VatRegion;
  name: string;
  nameAr: string;
  defaultRate: VatRate;
  standardRate: VatRate;
  reducedRates: VatRate[];
  zeroRatedCategories: string[];
  exemptCategories: string[];
  invoiceRequirements: InvoiceRequirement[];
  reportingRequirements: ReportingRequirement[];
  complianceEndpoint?: string;
}

/**
 * VAT region registry
 */
export const VAT_REGION_CONFIG: Record<VatRegion, VatRegionConfig> = {
  UAE: {
    region: 'UAE',
    name: 'United Arab Emirates',
    nameAr: 'الإمارات العربية المتحدة',
    defaultRate: VatRate.STANDARD_5,
    standardRate: VatRate.STANDARD_5,
    reducedRates: [VatRate.ZERO, VatRate.EXEMPT],
    zeroRatedCategories: ['export', 'air-transport', 'sea-transport', 'land-transport', 'medical', 'education'],
    exemptCategories: ['bare-land', 'residential-rent', 'local-public-transport'],
    invoiceRequirements: [
      'company_name',
      'vat_number',
      'invoice_date',
      'invoice_number',
      'customer_details',
      'itemized_list',
      'vat_breakdown',
      'total_amount',
    ],
    reportingRequirements: [
      'quarterly_vat_return',
      'vat_on_expenses',
      'vat_on_revenue',
      'reversed_charge',
    ],
    complianceEndpoint: 'https://vat.gov.ae/api',
  },
  SAUDI: {
    region: 'SAUDI',
    name: 'Saudi Arabia',
    nameAr: 'المملكة العربية السعودية',
    defaultRate: VatRate.STANDARD_15,
    standardRate: VatRate.STANDARD_15,
    reducedRates: [VatRate.ZERO, VatRate.EXEMPT],
    zeroRatedCategories: ['export', 'healthcare', 'education', 'investment-gold', 'real-estate'],
    exemptCategories: ['bare-land', 'residential-rent', 'financial-services', 'insurance'],
    invoiceRequirements: [
      'company_name',
      'vat_number',
      'invoice_date',
      'invoice_number',
      'invoice_time',
      'customer_details',
      'itemized_list',
      'vat_breakdown',
      'total_amount',
      'qr_code',
      'zatca_hash',
    ],
    reportingRequirements: [
      'monthly_vat_return',
      'vat_on_expenses',
      'vat_on_revenue',
      'reversed_charge',
      'tpin_verification',
    ],
    complianceEndpoint: 'https://zatca.gov.sa',
  },
};

// ============================================================================
// VAT Rate Types
// ============================================================================

/**
 * VAT rate types
 */
export enum VatRate {
  /** Zero rate - 0% */
  ZERO = 0,
  /** Exempt - No VAT */
  EXEMPT = -1,
  /** Reduced rate - 5% (UAE standard) */
  REDUCED_5 = 5,
  /** Standard rate - 15% (Saudi Arabia) */
  STANDARD_15 = 15,
  /** Legacy rate for backward compatibility */
  STANDARD_5 = 5,
}

/**
 * VAT rate metadata
 */
export interface VatRateInfo {
  rate: VatRate;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  applicableRegions: VatRegion[];
  isDefault?: boolean;
}

/**
 * VAT rate registry
 */
export const VAT_RATE_REGISTRY: VatRateInfo[] = [
  {
    rate: VatRate.ZERO,
    name: 'Zero Rated',
    nameAr: 'صفر',
    description: 'Goods or services with 0% VAT',
    descriptionAr: 'سلع أو خدمات بنسبة 0٪ ضريبة القيمة المضافة',
    applicableRegions: ['UAE', 'SAUDI'],
  },
  {
    rate: VatRate.EXEMPT,
    name: 'Exempt',
    nameAr: 'معفى',
    description: 'Goods or services exempt from VAT',
    descriptionAr: 'سلع أو خدمات معفاة من ضريبة القيمة المضافة',
    applicableRegions: ['UAE', 'SAUDI'],
  },
  {
    rate: VatRate.REDUCED_5,
    name: 'Reduced Rate',
    nameAr: 'مخفض',
    description: 'Standard rate for UAE (5%)',
    descriptionAr: 'السعر القياسي للإمارات (5٪)',
    applicableRegions: ['UAE'],
    isDefault: true,
  },
  {
    rate: VatRate.STANDARD_15,
    name: 'Standard Rate',
    nameAr: 'قياسي',
    description: 'Standard rate for Saudi Arabia (15%)',
    descriptionAr: 'السعر القياسي للمملكة العربية السعودية (15٪)',
    applicableRegions: ['SAUDI'],
    isDefault: true,
  },
];

// ============================================================================
// Invoice Type Types
// ============================================================================

/**
 * Invoice types supported
 */
export type InvoiceType = 'standard' | 'simplified' | 'credit_note' | 'debit_note';

/**
 * Invoice type metadata
 */
export interface InvoiceTypeInfo {
  type: InvoiceType;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  applicableRegions: VatRegion[];
  requiresCustomerVatNumber: boolean;
  minAmountThreshold?: number;
}

/**
 * Invoice type registry
 */
export const INVOICE_TYPE_REGISTRY: InvoiceTypeInfo[] = [
  {
    type: 'standard',
    name: 'Standard Invoice',
    nameAr: 'فاتورة ضريبية',
    description: 'Full invoice with all required fields for B2B transactions',
    descriptionAr: 'فاتورة كاملة بجميع الحقول المطلوبة للمعاملات بين الشركات',
    applicableRegions: ['UAE', 'SAUDI'],
    requiresCustomerVatNumber: true,
  },
  {
    type: 'simplified',
    name: 'Simplified Invoice',
    nameAr: 'فاتورة مبسطة',
    description: 'Simplified invoice for B2C transactions under threshold',
    descriptionAr: 'فاتورة مبسطة للمعاملات من الشركات إلى المستهلكين',
    applicableRegions: ['UAE', 'SAUDI'],
    requiresCustomerVatNumber: false,
    minAmountThreshold: 1000, // AED/SAR
  },
  {
    type: 'credit_note',
    name: 'Credit Note',
    nameAr: 'إشعار دائن',
    description: 'Credit note for returns or adjustments',
    descriptionAr: 'إشعار دائن للإرجاع أو التعديلات',
    applicableRegions: ['UAE', 'SAUDI'],
    requiresCustomerVatNumber: true,
  },
  {
    type: 'debit_note',
    name: 'Debit Note',
    nameAr: 'إشعار مدين',
    description: 'Debit note for additional charges',
    descriptionAr: 'إشعار مدين للرسوم الإضافية',
    applicableRegions: ['UAE', 'SAUDI'],
    requiresCustomerVatNumber: true,
  },
];

// ============================================================================
// ZATCA Compliance Types (Saudi Arabia)
// ============================================================================

/**
 * ZATCA (Zakat, Tax and Customs Authority) compliance levels
 */
export type ZatcaComplianceLevel = 'ready' | 'phase1' | 'phase2' | 'production';

/**
 * ZATCA invoice data for Saudi Arabia
 */
export interface ZatcaInvoiceData {
  /** Invoice hash (Base64 encoded) */
  invoiceHash: string;
  /** Previous invoice hash for chain integrity */
  previousInvoiceHash?: string;
  /** ISO 8601 timestamp of invoice generation */
  invoiceTimestamp: string;
  /** Production certificate ID from ZATCA */
  productionCertificateId?: string;
  /** Certificate Signing Request */
  csr?: string;
  /** Invoice signature */
  signature?: string;
  /** Symmetric signature for phase 2 */
  symmetricSignature?: string;
  /** UUID for signature */
  signatureUUID?: string;
  /** Compliance request ID */
  complianceRequestId?: string;
  /** Clearance request ID */
  clearanceRequestId?: string;
  /** Clearance status from ZATCA */
  clearanceStatus?: 'CLEARED' | 'REJECTED' | 'PENDING';
  /** Rejection reason if rejected */
  rejectionReason?: string;
  /** QR code data URL */
  qrCodeBase64?: string;
  /** QR code PNG data URL */
  qrCodeImage?: string;
}

/**
 * ZATCA compliance check result
 */
export interface ZatcaComplianceCheck {
  isCompliant: boolean;
  errors: ZatcaComplianceError[];
  warnings: ZatcaComplianceWarning[];
  checkedAt: string;
}

/**
 * ZATCA compliance error
 */
export interface ZatcaComplianceError {
  code: string;
  field: string;
  message: string;
  messageAr: string;
}

/**
 * ZATCA compliance warning
 */
export interface ZatcaComplianceWarning {
  code: string;
  field: string;
  message: string;
  messageAr: string;
}

/**
 * ZATCA API configuration
 */
export interface ZatcaConfig {
  /** Environment: 'sandbox' or 'production' */
  environment: 'sandbox' | 'production';
  /** API base URL */
  baseUrl: string;
  /** Client ID from ZATCA portal */
  clientId: string;
  /** Client secret from ZATCA portal */
  clientSecret: string;
  /** Private key for signing (PEM format) */
  privateKey: string;
  /** Public key certificate (PEM format) */
  publicCertificate: string;
  /** OTP for certificate activation */
  otp?: string;
  /** VAT registration number */
  vatNumber: string;
  /** Company CR number */
  crNumber: string;
  /** Invoice type configuration */
  invoiceConfiguration: ZatcaInvoiceConfig;
}

/**
 * ZATCA invoice configuration
 */
export interface ZatcaInvoiceConfig {
  /** Enable simplified invoices */
  enableSimplifiedInvoices: boolean;
  /** Minimum threshold for simplified invoices */
  simplifiedInvoiceThreshold: number;
  /** Enable B2C QR code generation */
  enableB2cQrCode: boolean;
  /** Enable B2B ZATCA reporting */
  enableB2bReporting: boolean;
}

/**
 * ZATCA API response types
 */
export interface ZatcaComplianceResponse {
  /** Request ID */
  requestId: string;
  /** Compliance status */
  status: 'COMPLIANT' | 'NOT_COMPLIANT';
  /** Binary SID (Serial ID) */
  binarySecurityToken?: string;
  /** Approved invoice types */
  approvedInvoiceTypes?: string[];
  /** Certificate information */
  certificateInfo?: {
    serialNumber: string;
    issueDate: string;
    expiryDate: string;
  };
  /** Errors if not compliant */
  errors?: {
    code: string;
    message: string;
  }[];
}

export interface ZatcaClearanceResponse {
  /** Request ID */
  requestId: string;
  /** Clearance status */
  status: 'CLEARED' | 'REJECTED' | 'PENDING';
  /** Cleared invoice hash */
  clearedInvoiceHash?: string;
  /** QR code data */
  qrCode?: string;
  /** Cleared timestamp */
  clearedTimestamp?: string;
  /** Rejection reason */
  rejectionReason?: string;
  /** Warnings */
  warnings?: string[];
}

export interface ZatcaReportingResponse {
  /** Request ID */
  requestId: string;
  /** Reporting status */
  status: 'REPORTED' | 'PENDING' | 'FAILED';
  /** Reported timestamp */
  reportedTimestamp?: string;
}

// ============================================================================
// VAT Calculation Types
// ============================================================================

/**
 * VAT calculation result
 */
export interface VatCalculation {
  /** Net amount (before VAT) */
  netAmount: number;
  /** VAT rate applied */
  rate: VatRate;
  /** VAT amount */
  vatAmount: number;
  /** Gross amount (including VAT) */
  grossAmount: number;
  /** VAT region */
  region: VatRegion;
  /** Whether zero-rated or exempt */
  isZeroRated: boolean;
  /** Is exempt from VAT */
  isExempt: boolean;
}

/**
 * VAT breakdown item for invoice
 */
export interface VatBreakdownItem {
  /** VAT rate */
  rate: VatRate;
  /** Rate as percentage string */
  rateLabel: string;
  /** Net amount for this rate */
  netAmount: number;
  /** VAT amount for this rate */
  vatAmount: number;
  /** Gross amount for this rate */
  grossAmount: number;
  /** Number of items at this rate */
  itemCount: number;
}

/**
 * Complete VAT breakdown for an invoice
 */
export interface VatBreakdown {
  /** Items grouped by rate */
  items: VatBreakdownItem[];
  /** Total net amount */
  totalNet: number;
  /** Total VAT amount */
  totalVat: number;
  /** Total gross amount */
  totalGross: number;
  /** VAT region */
  region: VatRegion;
  /** Invoice currency */
  currency: string;
}

/**
 * VAT summary for reporting
 */
export interface VatSummary {
  period: {
    startDate: string;
    endDate: string;
  };
  /** Total output VAT (collected) */
  outputVat: number;
  /** Total input VAT (paid) */
  inputVat: number;
  /** Net VAT payable/receivable */
  netVat: number;
  /** VAT liability status */
  liabilityStatus: 'payable' | 'receivable' | 'neutral';
  /** Breakdown by rate */
  breakdown: VatBreakdownItem[];
  /** Adjustments and credits */
  adjustments: VatAdjustment[];
  /** Currency */
  currency: string;
}

/**
 * VAT adjustment
 */
export interface VatAdjustment {
  /** Adjustment type */
  type: 'credit_note' | 'debit_note' | 'correction' | 'reversal';
  /** Reference number */
  referenceNumber: string;
  /** Adjustment amount */
  amount: number;
  /** Reason */
  reason: string;
  /** Adjustment date */
  date: string;
}

// ============================================================================
// Invoice Requirements
// ============================================================================

/**
 * Invoice requirement
 */
export interface InvoiceRequirement {
  /** Field name */
  field: string;
  /** Field label */
  label: string;
  /** Field label in Arabic */
  labelAr: string;
  /** Whether it's mandatory */
  required: boolean;
  /** Applicable invoice types */
  applicableTo: InvoiceType[];
  /** Validation rule */
  validation?: {
    type: 'string' | 'number' | 'date' | 'email' | 'phone' | 'vat_number' | 'cr_number';
    minLength?: number;
    maxLength?: number;
    pattern?: string;
  };
}

/**
 * Invoice validation result
 */
export interface InvoiceValidationResult {
  isValid: boolean;
  errors: InvoiceValidationError[];
  warnings: InvoiceValidationWarning[];
}

/**
 * Invoice validation error
 */
export interface InvoiceValidationError {
  field: string;
  code: string;
  message: string;
  messageAr: string;
}

/**
 * Invoice validation warning
 */
export interface InvoiceValidationWarning {
  field: string;
  code: string;
  message: string;
  messageAr: string;
}

// ============================================================================
// Reporting Requirements
// ============================================================================

/**
 * Reporting requirement
 */
export interface ReportingRequirement {
  /** Report type */
  type: string;
  /** Report name */
  name: string;
  /** Report name in Arabic */
  nameAr: string;
  /** Frequency */
  frequency: 'monthly' | 'quarterly' | 'annually';
  /** Due date offset from period end */
  dueDays: number;
  /** Whether e-invoicing is required */
  requiresEInvoicing: boolean;
  /** Additional requirements */
  additionalRequirements?: string[];
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get VAT rate info by rate value
 */
export function getVatRateInfo(rate: VatRate): VatRateInfo | undefined {
  return VAT_RATE_REGISTRY.find((r) => r.rate === rate);
}

/**
 * Get default VAT rate for a region
 */
export function getDefaultVatRate(region: VatRegion): VatRate {
  return VAT_REGION_CONFIG[region].defaultRate;
}

/**
 * Check if VAT is applicable (not zero-rated or exempt)
 */
export function isVatApplicable(rate: VatRate): boolean {
  return rate > 0;
}

/**
 * Calculate VAT amount
 */
export function calculateVatAmount(netAmount: number, rate: VatRate): number {
  if (rate <= 0) return 0;
  return Math.round(netAmount * (rate / 100) * 100) / 100;
}

/**
 * Calculate gross amount including VAT
 */
export function calculateGrossAmount(netAmount: number, rate: VatRate): number {
  return Math.round((netAmount + calculateVatAmount(netAmount, rate)) * 100) / 100;
}

/**
 * Extract net amount from gross
 */
export function calculateNetAmount(grossAmount: number, rate: VatRate): number {
  if (rate <= 0) return grossAmount;
  return Math.round((grossAmount / (1 + rate / 100)) * 100) / 100;
}

/**
 * Format VAT rate for display
 */
export function formatVatRate(rate: VatRate, locale: 'zh' | 'en' | 'ar' = 'en'): string {
  if (rate === VatRate.EXEMPT) {
    return locale === 'ar' ? 'معفى' : 'Exempt';
  }
  if (rate === VatRate.ZERO) {
    return locale === 'ar' ? '0%' : '0%';
  }
  return `${rate}%`;
}
