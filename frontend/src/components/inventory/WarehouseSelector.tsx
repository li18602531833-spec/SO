'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Warehouse } from '@/hooks/useInventory';

interface WarehouseSelectorProps {
  warehouses: Warehouse[];
  value?: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  includeAll?: boolean;
}

export function WarehouseSelector({
  warehouses,
  value,
  onValueChange,
  placeholder,
  className,
  includeAll = true,
}: WarehouseSelectorProps) {
  const t = useTranslations();
  const locale = useLocale();

  const getWarehouseName = (warehouse: Warehouse) => {
    return locale === 'ar' ? warehouse.nameAr : warehouse.name;
  };

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className}>
        <SelectValue placeholder={placeholder || t('inventory.selectWarehouse')} />
      </SelectTrigger>
      <SelectContent>
        {includeAll && (
          <SelectItem value="all">{t('inventory.allWarehouses')}</SelectItem>
        )}
        {warehouses
          .filter((w) => w.isActive)
          .map((warehouse) => (
            <SelectItem key={warehouse.id} value={warehouse.id}>
              {warehouse.code} - {getWarehouseName(warehouse)}
            </SelectItem>
          ))}
      </SelectContent>
    </Select>
  );
}
