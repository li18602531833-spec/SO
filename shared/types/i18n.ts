/**
 * Internationalization (i18n) Types for BazaarFlow
 * Middle East Multi-language ERP System
 */

// ============================================================================
// Locale Types
// ============================================================================

/**
 * Supported locales in BazaarFlow
 */
export type Locale = 'zh' | 'en' | 'ar';

/**
 * Locale metadata
 */
export interface LocaleInfo {
  code: Locale;
  /** Display name in English */
  name: string;
  /** Display name in native language */
  nativeName: string;
  /** Language code (ISO 639-1) */
  languageCode: string;
  /** Country/Region code (ISO 3166-1) */
  countryCode?: string;
  /** Text direction */
  direction: Direction;
  /** Date format pattern */
  dateFormat: string;
  /** Time format pattern */
  timeFormat: string;
  /** Number format config */
  numberFormat: NumberFormatConfig;
  /** Currency format config */
  currencyFormat: CurrencyFormatConfig;
  /** Is RTL (Right-to-Left) */
  isRTL: boolean;
  /** Available translations */
  availableTranslations: string[];
}

/**
 * Number format configuration per locale
 */
export interface NumberFormatConfig {
  /** Decimal separator */
  decimalSeparator: '.' | ',' | '٫';
  /** Thousand separator */
  thousandSeparator: ',' | '.' | ' ' | '٬';
  /** Number of decimal places */
  decimalPlaces: number;
  /** Percentage format */
  percentFormat: string;
}

/**
 * Currency format configuration per locale
 */
export interface CurrencyFormatConfig {
  /** Currency symbol position */
  symbolPosition: 'before' | 'after';
  /** Space between amount and symbol */
  symbolSpace: 'none' | 'thin' | 'normal';
  /** Show currency code */
  showCode: boolean;
  /** Show currency symbol */
  showSymbol: boolean;
}

/**
 * Locale registry
 */
export const LOCALE_REGISTRY: Record<Locale, LocaleInfo> = {
  zh: {
    code: 'zh',
    name: 'Chinese (Simplified)',
    nativeName: '简体中文',
    languageCode: 'zh',
    countryCode: 'CN',
    direction: 'ltr',
    dateFormat: 'YYYY-MM-DD',
    timeFormat: 'HH:mm:ss',
    numberFormat: {
      decimalSeparator: '.',
      thousandSeparator: ',',
      decimalPlaces: 2,
      percentFormat: '#,##0.00%',
    },
    currencyFormat: {
      symbolPosition: 'before',
      symbolSpace: 'none',
      showCode: false,
      showSymbol: true,
    },
    isRTL: false,
    availableTranslations: ['en', 'ar'],
  },
  en: {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    languageCode: 'en',
    countryCode: 'AE',
    direction: 'ltr',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm:ss',
    numberFormat: {
      decimalSeparator: '.',
      thousandSeparator: ',',
      decimalPlaces: 2,
      percentFormat: '#,##0.00%',
    },
    currencyFormat: {
      symbolPosition: 'before',
      symbolSpace: 'normal',
      showCode: false,
      showSymbol: true,
    },
    isRTL: false,
    availableTranslations: ['zh', 'ar'],
  },
  ar: {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    languageCode: 'ar',
    countryCode: 'AE',
    direction: 'rtl',
    dateFormat: 'DD/MM/YYYY',
    timeFormat: 'HH:mm:ss',
    numberFormat: {
      decimalSeparator: '٫',
      thousandSeparator: '٬',
      decimalPlaces: 2,
      percentFormat: '٪#,##0.00',
    },
    currencyFormat: {
      symbolPosition: 'after',
      symbolSpace: 'normal',
      showCode: false,
      showSymbol: true,
    },
    isRTL: true,
    availableTranslations: ['zh', 'en'],
  },
};

// ============================================================================
// Direction Types
// ============================================================================

/**
 * Text direction
 */
export type Direction = 'ltr' | 'rtl';

/**
 * Get direction for a locale
 */
export function getDirection(locale: Locale): Direction {
  return LOCALE_REGISTRY[locale].direction;
}

/**
 * Check if locale is RTL
 */
export function isRTL(locale: Locale): boolean {
  return LOCALE_REGISTRY[locale].isRTL;
}

// ============================================================================
// Translation Types
// ============================================================================

/**
 * Translation key - dot-notation path to translation
 * Example: 'invoice.title', 'product.create.success', 'common.buttons.save'
 */
export type TranslationKey = string;

/**
 * Translation value - the actual translated text
 */
export type TranslationValue = string;

/**
 * Translation namespace
 */
export type TranslationNamespace = 'common' | 'invoice' | 'product' | 'customer' | 'supplier' | 'warehouse' | 'report' | 'settings' | 'auth' | 'errors' | 'validation' | 'menu' | 'dashboard';

/**
 * Translation dictionary for a single language
 */
export interface TranslationDictionary {
  [namespace: string]: {
    [key: string]: string;
  };
}

/**
 * Complete translations for all supported locales
 */
export interface Translations {
  zh: TranslationDictionary;
  en: TranslationDictionary;
  ar: TranslationDictionary;
}

/**
 * Translation interpolation params
 */
export type TranslationParams = Record<string, string | number | boolean>;

/**
 * Pluralization configuration
 */
export interface PluralConfig {
  /** One form */
  one: string;
  /** Two form (some languages) */
  two?: string;
  /** Few form (some languages) */
  few?: string;
  /** Many form (some languages) */
  many?: string;
  /** Other form (required) */
  other: string;
}

/**
 * Translation function signature
 */
export type TranslateFunction = (
  key: TranslationKey,
  params?: TranslationParams,
  locale?: Locale
) => string;

/**
 * Plural translation function signature
 */
export type PluralFunction = (
  key: TranslationKey,
  count: number,
  params?: TranslationParams,
  locale?: Locale
) => string;

// ============================================================================
// Formatting Types
// ============================================================================

/**
 * Date formatting options
 */
export interface DateFormatOptions {
  /** Format pattern */
  format?: string;
  /** Timezone */
  timezone?: string;
  /** Locale for month/day names */
  locale?: Locale;
}

/**
 * Number formatting options
 */
export interface NumberFormatOptions {
  /** Number of decimal places */
  decimals?: number;
  /** Minimum integer digits */
  minIntegerDigits?: number;
  /** Use grouping (thousand separators) */
  useGrouping?: boolean;
  /** Grouping separator */
  groupingSeparator?: string;
  /** Decimal separator */
  decimalSeparator?: string;
  /** Notation (standard, scientific, engineering, compact) */
  notation?: 'standard' | 'scientific' | 'engineering' | 'compact';
}

/**
 * Percentage formatting options
 */
export interface PercentFormatOptions {
  /** Number of decimal places */
  decimals?: number;
  /** Scale factor (100 for percentage, 1 for fraction) */
  scale?: number;
  /** Show percent sign */
  showSign?: boolean;
}

// ============================================================================
// RTL Support Types
// ============================================================================

/**
 * CSS direction property
 */
export type CssDirection = 'ltr' | 'rtl';

/**
 * RTL-aware spacing
 */
export interface Spacing {
  /** Left margin/padding */
  start: number | string;
  /** Right margin/padding */
  end: number | string;
}

/**
 * RTL-aware position
 */
export interface Position {
  /** Left position */
  left: number | string;
  /** Right position */
  right: number | string;
}

/**
 * Icon flip config for RTL
 */
export interface IconFlipConfig {
  /** Whether to flip horizontally */
  flipHorizontal: boolean;
  /** Whether to flip vertically */
  flipVertical: boolean;
  /** Rotation in degrees */
  rotation?: number;
}

/**
 * Get icon flip config based on direction
 */
export function getIconFlipConfig(direction: Direction, iconName: string): IconFlipConfig {
  // Icons that should NOT be flipped in RTL
  const nonFlipIcons = [
    'arrow-right',
    'chevron-right',
    'chevrons-right',
    'arrow-left', // Direction indicators
    'chevron-left',
    'chevrons-left',
  ];

  // Icons that should be flipped in RTL
  const shouldFlip = !nonFlipIcons.includes(iconName);

  return {
    flipHorizontal: shouldFlip && direction === 'rtl',
    flipVertical: false,
  };
}

// ============================================================================
// UI Component Types
// ============================================================================

/**
 * Bilingual text (Chinese + English + Arabic)
 */
export interface BilingualText {
  /** Chinese text */
  zh: string;
  /** English text */
  en: string;
  /** Arabic text */
  ar?: string;
}

/**
 * Get localized text from bilingual text
 */
export function getLocalizedText(
  text: BilingualText,
  locale: Locale
): string {
  if (locale === 'zh') return text.zh;
  if (locale === 'ar') return text.ar || text.en;
  return text.en;
}

/**
 * Form field label (bilingual)
 */
export interface FormLabel {
  label: string;
  labelAr?: string;
  placeholder?: string;
  placeholderAr?: string;
  helpText?: string;
  helpTextAr?: string;
}

/**
 * Validation message (bilingual)
 */
export interface ValidationMessage {
  message: string;
  messageAr?: string;
}

// ============================================================================
// Currency Locale Mapping
// ============================================================================

/**
 * Default currency for locale
 */
export const LOCALE_DEFAULT_CURRENCY: Record<Locale, string> = {
  zh: 'AED',
  en: 'AED',
  ar: 'AED',
};

/**
 * Default timezone for locale
 */
export const LOCALE_DEFAULT_TIMEZONE: Record<Locale, string> = {
  zh: 'Asia/Dubai',
  en: 'Asia/Dubai',
  ar: 'Asia/Riyadh',
};

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Get locale info
 */
export function getLocaleInfo(locale: Locale): LocaleInfo {
  return LOCALE_REGISTRY[locale];
}

/**
 * Get available locales
 */
export function getAvailableLocales(): Locale[] {
  return Object.keys(LOCALE_REGISTRY) as Locale[];
}

/**
 * Detect browser locale
 */
export function detectBrowserLocale(): Locale {
  const browserLang = typeof navigator !== 'undefined' ? navigator.language.split('-')[0] : 'en';
  if (browserLang === 'zh') return 'zh';
  if (browserLang === 'ar') return 'ar';
  return 'en';
}

/**
 * Get date format pattern for locale
 */
export function getDateFormat(locale: Locale): string {
  return LOCALE_REGISTRY[locale].dateFormat;
}

/**
 * Get time format pattern for locale
 */
export function getTimeFormat(locale: Locale): string {
  return LOCALE_REGISTRY[locale].timeFormat;
}

/**
 * Format date according to locale
 */
export type DateFormatter = (date: Date | string, locale: Locale, options?: DateFormatOptions) => string;

/**
 * Format number according to locale
 */
export type NumberFormatter = (value: number, locale: Locale, options?: NumberFormatOptions) => string;

/**
 * Get localized number format
 */
export function getNumberFormat(locale: Locale): NumberFormatConfig {
  return LOCALE_REGISTRY[locale].numberFormat;
}

/**
 * Get localized currency format
 */
export function getCurrencyFormat(locale: Locale): CurrencyFormatConfig {
  return LOCALE_REGISTRY[locale].currencyFormat;
}
