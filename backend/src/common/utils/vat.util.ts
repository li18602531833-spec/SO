/**
 * VAT 计算工具 (VAT Calculator)
 * 支持 UAE VAT 5% 和 Saudi Arabia VAT 15%
 */

export enum VatType {
  UAE_5 = 'UAE_5',    // UAE VAT 5%
  SA_15 = 'SA_15',     // Saudi Arabia VAT 15%
  EXEMPT = 'EXEMPT',   // 免税
  ZERO = 'ZERO',       // 零税率
}

// VAT 税率
export const VatRates: Record<VatType, number> = {
  [VatType.UAE_5]: 0.05,
  [VatType.SA_15]: 0.15,
  [VatType.EXEMPT]: 0,
  [VatType.ZERO]: 0,
};

// VAT 税率名称
export const VatRateNames: Record<VatType, { zh: string; en: string; ar: string }> = {
  [VatType.UAE_5]: { zh: '阿联酋增值税 5%', en: 'UAE VAT 5%', ar: 'ضريبة القيمة المضافة الإماراتية 5٪' },
  [VatType.SA_15]: { zh: '沙特增值税 15%', en: 'Saudi VAT 15%', ar: 'ضريبة القيمة المضافة السعودية 15٪' },
  [VatType.EXEMPT]: { zh: '免税', en: 'VAT Exempt', ar: 'معفى من الضريبة' },
  [VatType.ZERO]: { zh: '零税率', en: 'Zero Rate', ar: 'معدل صفري' },
};

/**
 * 计算 VAT 金额
 */
export function calculateVat(
  subtotal: number,
  vatType: VatType,
): { vatAmount: number; total: number; vatRate: number } {
  const rate = VatRates[vatType];
  const vatAmount = Number((subtotal * rate).toFixed(2));
  const total = Number((subtotal + vatAmount).toFixed(2));

  return {
    vatAmount,
    total,
    vatRate: rate,
  };
}

/**
 * 从总额反算 VAT
 */
export function reverseCalculateVat(
  total: number,
  vatType: VatType,
): { subtotal: number; vatAmount: number; vatRate: number } {
  const rate = VatRates[vatType];
  const subtotal = Number((total / (1 + rate)).toFixed(2));
  const vatAmount = Number((total - subtotal).toFixed(2));

  return {
    subtotal,
    vatAmount,
    vatRate: rate,
  };
}

/**
 * 获取 VAT 类型描述
 */
export function getVatTypeDescription(
  vatType: VatType,
  language: string = 'zh',
): string {
  const names = VatRateNames[vatType];
  const langKey = language as 'zh' | 'en' | 'ar';
  return names[langKey] || names.en;
}

/**
 * 根据国家获取默认 VAT 类型
 */
export function getDefaultVatType(country: string): VatType {
  const countryLower = country.toLowerCase();
  
  if (countryLower === 'saudi arabia' || countryLower === 'sa' || countryLower === 'ksa') {
    return VatType.SA_15;
  }
  
  if (countryLower === 'uae' || countryLower === 'united arab emirates' || countryLower === 'ae') {
    return VatType.UAE_5;
  }
  
  // 默认返回 UAE
  return VatType.UAE_5;
}

/**
 * ZATCA 电子发票 QR 码生成（简化版）
 * Saudi Arabia ZATCA 要求
 * 
 * 实际 ZATCA QR 生成规则更复杂，需要：
 * - Seller TIN
 * - VAT Registration Number
 * - Invoice Timestamp
 * - Total VAT Amount
 * - Total Amount
 * - SHA-256 Hash
 */
export interface ZatcaQrParams {
  sellerName: string;
  sellerVatNumber: string;
  invoiceDate: Date;
  totalVat: number;
  totalAmount: number;
  vatRate?: number;
}

/**
 * 生成简化的 ZATCA QR Code 字符串
 */
export function generateZatcaQrCode(params: ZatcaQrParams): string {
  const { sellerName, sellerVatNumber, invoiceDate, totalVat, totalAmount, vatRate } = params;
  
  // 格式化日期时间 (ISO 8601)
  const timestamp = invoiceDate.toISOString();
  
  // 构建 QR 数据字符串 (TLV 格式简化版)
  const qrData = [
    1, sellerName,                          // Seller Name
    2, sellerVatNumber,                     // VAT Number
    3, timestamp,                           // Timestamp
    4, totalAmount.toFixed(2),              // Total Amount
    5, totalVat.toFixed(2),                 // VAT Amount
    vatRate ? 6 : null, vatRate ? (vatRate * 100).toFixed(0) + '%' : null, // VAT Rate
  ].filter(Boolean).join('|');

  // 实际项目中这里应该返回 Base64 编码或特定格式
  // 简化版本返回可用于生成 QR 的字符串
  return Buffer.from(qrData).toString('base64');
}

/**
 * 验证 VAT 税号格式
 */
export function validateVatNumber(vatNumber: string, country: string): boolean {
  if (!vatNumber) return false;
  
  // UAE VAT 号格式: 3位数字 + 字母 + 数字或字母
  if (country.toLowerCase() === 'uae') {
    const uaePattern = /^\d{3}[A-Z]\d{7}$/;
    return uaePattern.test(vatNumber);
  }
  
  // Saudi Arabia VAT 号格式: 15位数字
  if (country.toLowerCase().includes('saudi') || country.toLowerCase() === 'sa') {
    const saPattern = /^\d{15}$/;
    return saPattern.test(vatNumber);
  }
  
  // 默认验证
  return vatNumber.length >= 6 && vatNumber.length <= 20;
}

/**
 * 生成发票编号
 * 格式: INV-{YYYYMMDD}-{SEQUENCE}
 */
let invoiceSequence = 0;

export function generateInvoiceNumber(
  prefix: string = 'INV',
  date: Date = new Date(),
): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  invoiceSequence++;
  const sequence = String(invoiceSequence).padStart(6, '0');
  
  return `${prefix}-${year}${month}${day}-${sequence}`;
}

/**
 * 生成采购发票编号
 */
export function generatePurchaseInvoiceNumber(date: Date = new Date()): string {
  return generateInvoiceNumber('PINV', date);
}

/**
 * 生成销售发票编号
 */
export function generateSalesInvoiceNumber(date: Date = new Date()): string {
  return generateInvoiceNumber('INV', date);
}

/**
 * 检查是否需要开具 VAT 发票
 */
export function requiresVatInvoice(
  amount: number,
  country: string,
  vatType: VatType,
): boolean {
  // 低于阈值可以不开票（根据各国规定）
  if (amount < 1) return false;
  
  // 免税或零税率不需要
  if (vatType === VatType.EXEMPT || vatType === VatType.ZERO) {
    return false;
  }
  
  return true;
}
