/**
 * Currency and Exchange Rate Types for BazaarFlow
 * Middle East Multi-language ERP System
 */

// ============================================================================
// Currency Types
// ============================================================================

/**
 * Supported currency codes in BazaarFlow
 */
export enum CurrencyEnum {
  /** Chinese Yuan - 人民币 */
  CNY = 'CNY',
  /** UAE Dirham - درهم إماراتي */
  AED = 'AED',
  /** US Dollar - دولار أمريكي */
  USD = 'USD',
  /** Saudi Riyal - ريال سعودي */
  SAR = 'SAR',
}

/**
 * Currency code type alias for easier usage
 */
export type CurrencyCode = keyof typeof CurrencyEnum;

/**
 * Currency metadata for display purposes
 */
export interface CurrencyInfo {
  code: CurrencyCode;
  name: string;
  nameAr: string;
  symbol: string;
  symbolAr: string;
  decimalPlaces: number;
  decimalSeparator: '.' | ',';
  thousandSeparator: ',' | '.' | ' ' | '';
  isRightToLeft: boolean;
  exchangeRateToUSD?: number;
}

/**
 * Complete currency registry with metadata
 */
export const CURRENCY_REGISTRY: Record<CurrencyCode, CurrencyInfo> = {
  [CurrencyEnum.CNY]: {
    code: CurrencyEnum.CNY,
    name: 'Chinese Yuan',
    nameAr: 'يووان صيني',
    symbol: '¥',
    symbolAr: 'يوان',
    decimalPlaces: 2,
    decimalSeparator: '.',
    thousandSeparator: ',',
    isRightToLeft: false,
    exchangeRateToUSD: 7.25, // Approximate, should be fetched from API
  },
  [CurrencyEnum.AED]: {
    code: CurrencyEnum.AED,
    name: 'UAE Dirham',
    nameAr: 'درهم إماراتي',
    symbol: 'د.إ',
    symbolAr: 'درهم',
    decimalPlaces: 2,
    decimalSeparator: '.',
    thousandSeparator: ',',
    isRightToLeft: true,
    exchangeRateToUSD: 3.6725,
  },
  [CurrencyEnum.USD]: {
    code: CurrencyEnum.USD,
    name: 'US Dollar',
    nameAr: 'دولار أمريكي',
    symbol: '$',
    symbolAr: 'دولار',
    decimalPlaces: 2,
    decimalSeparator: '.',
    thousandSeparator: ',',
    isRightToLeft: false,
    exchangeRateToUSD: 1,
  },
  [CurrencyEnum.SAR]: {
    code: CurrencyEnum.SAR,
    name: 'Saudi Riyal',
    nameAr: 'ريال سعودي',
    symbol: 'ر.س',
    symbolAr: 'ريال',
    decimalPlaces: 2,
    decimalSeparator: '.',
    thousandSeparator: ',',
    isRightToLeft: true,
    exchangeRateToUSD: 3.75,
  },
};

/**
 * Default currency for a region
 */
export const REGION_DEFAULT_CURRENCY: Record<string, CurrencyCode> = {
  UAE: CurrencyEnum.AED,
  SA: CurrencyEnum.SAR,
  CN: CurrencyEnum.CNY,
  DEFAULT: CurrencyEnum.AED,
};

// ============================================================================
// Money Type
// ============================================================================

/**
 * Represents a monetary amount with currency
 * Used throughout the system for all financial calculations
 */
export interface Money {
  /** Monetary amount, stored as integer (cents/smallest unit) or decimal */
  amount: number;
  /** ISO 4217 currency code */
  currency: CurrencyCode;
}

/**
 * Money with display formatting attached
 * Used for UI display purposes
 */
export interface FormattedMoney extends Money {
  formatted: string;
  formattedAr: string;
  symbol: string;
  symbolAr: string;
}

/**
 * Money conversion result
 */
export interface MoneyConversion {
  original: Money;
  converted: Money;
  exchangeRate: number;
  timestamp: string;
}

/**
 * Money arithmetic operation options
 */
export interface MoneyOperationOptions {
  /** Rounding mode for calculations */
  roundingMode?: 'UP' | 'DOWN' | 'HALF_UP' | 'HALF_DOWN' | 'HALF_EVEN';
  /** Scale for decimal places */
  scale?: number;
  /** Whether to throw on currency mismatch */
  strictCurrency?: boolean;
}

// ============================================================================
// Exchange Rate Types
// ============================================================================

/**
 * Exchange rate between two currencies
 */
export interface ExchangeRate {
  id: string;
  /** Base currency code */
  baseCurrency: CurrencyCode;
  /** Target currency code */
  targetCurrency: CurrencyCode;
  /** Exchange rate (1 base = rate target) */
  rate: number;
  /** Inverse rate (1 target = inverseRate base) */
  inverseRate: number;
  /** When this rate becomes effective */
  effectiveDate: string;
  /** When this rate expires (optional) */
  expiryDate?: string;
  /** Source of the exchange rate */
  source: string;
  /** Whether this rate is currently active */
  isActive: boolean;
  /** Rate provider (e.g., 'ECB', 'Central Bank of UAE', 'Custom') */
  provider?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Batch exchange rate update
 */
export interface ExchangeRateUpdate {
  baseCurrency: CurrencyCode;
  rates: {
    targetCurrency: CurrencyCode;
    rate: number;
  }[];
  effectiveDate: string;
  source: string;
}

/**
 * Exchange rate query parameters
 */
export interface ExchangeRateQuery {
  baseCurrency?: CurrencyCode;
  targetCurrency?: CurrencyCode;
  effectiveDate?: string;
  includeInactive?: boolean;
}

/**
 * Latest exchange rates response from rate provider
 */
export interface ExchangeRateResponse {
  base: CurrencyCode;
  date: string;
  rates: Record<CurrencyCode, number>;
  timestamp?: number;
  source: string;
}

/**
 * Historical exchange rate query
 */
export interface HistoricalRateQuery {
  baseCurrency: CurrencyCode;
  targetCurrency: CurrencyCode;
  startDate: string;
  endDate: string;
  dataPoints?: number;
}

/**
 * Exchange rate time series data point
 */
export interface ExchangeRateDataPoint {
  date: string;
  rate: number;
  baseCurrency: CurrencyCode;
  targetCurrency: CurrencyCode;
}

/**
 * Exchange rate API configuration
 */
export interface ExchangeRateConfig {
  provider: 'frankfurter' | 'exchangerate-api' | 'openexchangerates' | 'custom';
  apiKey?: string;
  baseUrl?: string;
  fallbackRates?: Partial<Record<CurrencyCode, number>>;
  refreshInterval: number; // minutes
  timeout: number; // seconds
}

// ============================================================================
// Currency Formatting Functions
// ============================================================================

/**
 * Format a Money object to a display string
 * @param amount - The amount to format
 * @param currency - The currency code
 * @param locale - The locale for formatting (affects decimal/thousand separators)
 * @param options - Additional formatting options
 * @returns Formatted currency string
 */
export type CurrencyFormatter = (
  amount: number,
  currency: CurrencyCode,
  locale?: Locale,
  options?: CurrencyFormatOptions
) => string;

/**
 * Currency formatting options
 */
export interface CurrencyFormatOptions {
  /** Show currency symbol */
  showSymbol?: boolean;
  /** Show currency code */
  showCode?: boolean;
  /** Number of decimal places (overrides currency default) */
  decimalPlaces?: number;
  /** Use compact notation for large numbers */
  compact?: boolean;
  /** Include sign for positive numbers */
  showSign?: boolean;
}

/**
 * Convert amount between currencies
 * @param amount - Amount to convert
 * @param fromCurrency - Source currency
 * @param toCurrency - Target currency
 * @param exchangeRate - Exchange rate to use
 * @returns Converted Money object
 */
export type CurrencyConverter = (
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  exchangeRate: number
) => Money;

/**
 * Parse a currency string back to amount
 * @param formattedAmount - The formatted string
 * @param currency - The currency code
 * @returns Parsed amount (or null if invalid)
 */
export type CurrencyParser = (
  formattedAmount: string,
  currency: CurrencyCode
) => number | null;

/**
 * Convert amount to words (for checks/invoices)
 * @param amount - Amount to convert
 * @param currency - Currency code
 * @param locale - Output locale
 * @returns Amount in words
 */
export type AmountToWordsConverter = (
  amount: number,
  currency: CurrencyCode,
  locale: Locale
) => string;

/**
 * Get currency info by code
 * @param currency - Currency code
 * @returns Currency info or undefined
 */
export type GetCurrencyInfo = (currency: CurrencyCode) => CurrencyInfo | undefined;

// ============================================================================
// Locale Type (Forward Reference)
// ============================================================================

/**
 * Supported locales in BazaarFlow
 */
export type Locale = 'zh' | 'en' | 'ar';

// ============================================================================
// Utility Types
// ============================================================================

/**
 * Create a Money object with validation
 */
export function createMoney(amount: number, currency: CurrencyCode): Money {
  return {
    amount: Math.round(amount * 100) / 100,
    currency,
  };
}

/**
 * Check if two Money objects have the same currency
 */
export function isSameCurrency(a: Money, b: Money): boolean {
  return a.currency === b.currency;
}

/**
 * Check if money amount is zero
 */
export function isZero(money: Money): boolean {
  return money.amount === 0;
}

/**
 * Check if money amount is positive
 */
export function isPositive(money: Money): boolean {
  return money.amount > 0;
}

/**
 * Check if money amount is negative
 */
export function isNegative(money: Money): boolean {
  return money.amount < 0;
}

/**
 * Get zero money in a specific currency
 */
export function zeroMoney(currency: CurrencyCode): Money {
  return { amount: 0, currency };
}

/**
 * Compare two Money objects
 * @returns -1 if a < b, 0 if a === b, 1 if a > b
 */
export function compareMoney(a: Money, b: Money): -1 | 0 | 1 {
  if (a.currency !== b.currency) {
    throw new Error(`Cannot compare money of different currencies: ${a.currency} vs ${b.currency}`);
  }
  if (a.amount < b.amount) return -1;
  if (a.amount > b.amount) return 1;
  return 0;
}
