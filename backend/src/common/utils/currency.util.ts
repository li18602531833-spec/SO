/**
 * 双币种工具 (Dual Currency Utilities)
 * 支持 CNY (人民币) 和 AED (阿联酋迪拉姆)
 */

export enum CurrencyCode {
  CNY = 'CNY',
  AED = 'AED',
}

// 货币符号映射
export const CurrencySymbols: Record<CurrencyCode, string> = {
  [CurrencyCode.CNY]: '¥',
  [CurrencyCode.AED]: '',
};

// 货币名称映射
export const CurrencyNames: Record<CurrencyCode, Record<string, string>> = {
  [CurrencyCode.CNY]: { zh: '人民币', en: 'Chinese Yuan', ar: 'يوان صيني' },
  [CurrencyCode.AED]: { zh: '阿联酋迪拉姆', en: 'UAE Dirham', ar: 'درهم إماراتي' },
};

/**
 * 金额转换
 * @param amount 源金额
 * @param fromCurrency 源货币
 * @param toCurrency 目标货币
 * @param exchangeRate 汇率 (CNY -> AED)
 */
export function convertCurrency(
  amount: number,
  fromCurrency: CurrencyCode,
  toCurrency: CurrencyCode,
  exchangeRate: number,
): number {
  if (fromCurrency === toCurrency) {
    return amount;
  }

  if (fromCurrency === CurrencyCode.CNY && toCurrency === CurrencyCode.AED) {
    return amount * exchangeRate;
  }

  if (fromCurrency === CurrencyCode.AED && toCurrency === CurrencyCode.CNY) {
    return amount / exchangeRate;
  }

  throw new Error(`Unsupported currency conversion: ${fromCurrency} -> ${toCurrency}`);
}

/**
 * 获取汇率（预留接口）
 * 实际项目中可以从数据库或外部API获取
 */
export async function getExchangeRate(
  fromCurrency: CurrencyCode = CurrencyCode.CNY,
  toCurrency: CurrencyCode = CurrencyCode.AED,
): Promise<number> {
  // TODO: 从数据库或API获取
  // 暂时返回默认值 0.5 (1 CNY ≈ 0.5 AED)
  return 0.5;
}

/**
 * 格式化金额显示
 * @param amount 金额
 * @param currency 货币类型
 * @param language 显示语言
 */
export function formatCurrency(
  amount: number,
  currency: CurrencyCode,
  language: string = 'zh',
): string {
  const formatted = amount.toLocaleString(language === 'ar' ? 'ar-AE' : language === 'en' ? 'en-US' : 'zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  switch (currency) {
    case CurrencyCode.CNY:
      return `${CurrencySymbols.CNY}${formatted}`;
    case CurrencyCode.AED:
      return `${formatted} AED`;
    default:
      return `${formatted} ${currency}`;
  }
}

/**
 * 精确计算（避免浮点数精度问题）
 */
export function preciseCalculation(
  num1: number,
  num2: number,
  operation: 'add' | 'subtract' | 'multiply' | 'divide',
  precision: number = 2,
): number {
  const multiplier = Math.pow(10, precision);
  
  const n1 = Math.round(num1 * multiplier);
  const n2 = Math.round(num2 * multiplier);

  let result: number;
  switch (operation) {
    case 'add':
      result = (n1 + n2) / multiplier;
      break;
    case 'subtract':
      result = (n1 - n2) / multiplier;
      break;
    case 'multiply':
      result = (n1 * n2) / (multiplier * multiplier);
      break;
    case 'divide':
      result = n1 / n2;
      break;
    default:
      throw new Error('Invalid operation');
  }

  return Number(result.toFixed(precision));
}

/**
 * 计算订单总额（双币种）
 */
export function calculateOrderTotal(
  items: Array<{ quantity: number; unitPrice: number }>,
  currency: CurrencyCode,
  baseCurrency: CurrencyCode = CurrencyCode.CNY,
  exchangeRate: number = 1,
): { subtotal: number; total: number; currency: CurrencyCode } {
  const subtotal = items.reduce((sum, item) => {
    return sum + item.quantity * item.unitPrice;
  }, 0);

  // 如果订单货币与基础货币不同，进行转换
  let total = subtotal;
  if (currency !== baseCurrency) {
    total = convertCurrency(subtotal, baseCurrency, currency, exchangeRate);
  }

  return {
    subtotal: Number(subtotal.toFixed(2)),
    total: Number(total.toFixed(2)),
    currency,
  };
}
