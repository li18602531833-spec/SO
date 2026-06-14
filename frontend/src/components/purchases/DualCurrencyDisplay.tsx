/**
 * DualCurrencyDisplay Component
 * Shows amount in both primary and secondary currencies
 */

'use client';

import { useTranslations } from 'next-intl';
import { useAppStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/utils';
import type { Money, CurrencyCode } from '../../../../shared/types/api';

interface DualCurrencyDisplayProps {
  primary: Money;
  secondary?: Money;
  exchangeRate?: number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showSecondary?: boolean;
}

const SIZE_CLASSES = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-xl font-bold',
};

export function DualCurrencyDisplay({
  primary,
  secondary,
  exchangeRate,
  className = '',
  size = 'md',
  showSecondary = true,
}: DualCurrencyDisplayProps) {
  const { currency: displayCurrency } = useAppStore();
  const t = useTranslations('purchases');

  const isPrimaryDisplayed = primary.currency === displayCurrency;
  const primaryFormatted = formatCurrency(primary.amount, primary.currency as 'CNY' | 'AED');
  const secondaryFormatted = secondary
    ? formatCurrency(secondary.amount, secondary.currency as 'CNY' | 'AED')
    : null;

  // Determine which to show as primary based on user preference
  const mainAmount = isPrimaryDisplayed ? primaryFormatted : secondaryFormatted || primaryFormatted;
  const altAmount = isPrimaryDisplayed ? secondaryFormatted : primaryFormatted;

  return (
    <div className={className}>
      <span className={SIZE_CLASSES[size]}>{mainAmount}</span>
      {showSecondary && altAmount && (
        <span className="text-xs text-muted-foreground ms-2">
          ≈ {altAmount}
          {exchangeRate && (
            <span className="text-muted-foreground/70 ms-1">
              (1 {primary.currency} = {exchangeRate} {secondary?.currency || ''})
            </span>
          )}
        </span>
      )}
    </div>
  );
}

/**
 * Simple dual currency formatter (non-component)
 */
export function formatDualCurrency(
  primary: Money,
  secondary?: Money,
  displayCurrency?: 'CNY' | 'AED'
): string {
  const main = formatCurrency(primary.amount, primary.currency as 'CNY' | 'AED');
  if (!secondary) return main;
  const alt = formatCurrency(secondary.amount, secondary.currency as 'CNY' | 'AED');
  return `${main} ≈ ${alt}`;
}
