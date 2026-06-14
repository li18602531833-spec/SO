'use client';

import { useTranslations } from 'next-intl';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface DateRangePickerProps {
  startDate: string;
  endDate: string;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  className?: string;
}

export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  className,
}: DateRangePickerProps) {
  const t = useTranslations();

  return (
    <div className={`flex flex-col sm:flex-row gap-3 ${className || ''}`}>
      <div className="flex-1 space-y-1">
        <Label htmlFor="start-date" className="text-xs text-muted-foreground">
          {t('reports.startDate')}
        </Label>
        <Input
          id="start-date"
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="h-9"
        />
      </div>
      <div className="flex-1 space-y-1">
        <Label htmlFor="end-date" className="text-xs text-muted-foreground">
          {t('reports.endDate')}
        </Label>
        <Input
          id="end-date"
          type="date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="h-9"
        />
      </div>
    </div>
  );
}
