'use client';

import { cn } from '@/lib/utils';

interface BarItem {
  label: string;
  value: number;
  color?: string;
}

interface SimpleBarChartProps {
  data: BarItem[];
  maxValue?: number;
  height?: number;
  showValues?: boolean;
  formatValue?: (value: number) => string;
  className?: string;
}

export function SimpleBarChart({
  data,
  maxValue: propMaxValue,
  height = 200,
  showValues = true,
  formatValue = (v) => v.toLocaleString(),
  className,
}: SimpleBarChartProps) {
  const maxValue = propMaxValue ?? Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={cn('flex items-end gap-1 sm:gap-2', className)} style={{ height }}>
      {data.map((item, index) => {
        const barHeight = maxValue > 0 ? (item.value / maxValue) * 100 : 0;
        const defaultColor = `hsl(var(--primary))`;

        return (
          <div
            key={index}
            className="flex-1 flex flex-col items-center gap-1 min-w-0"
          >
            {showValues && (
              <span className="text-[10px] sm:text-xs text-muted-foreground truncate w-full text-center">
                {formatValue(item.value)}
              </span>
            )}
            <div className="w-full relative" style={{ height: `${height - 30}px` }}>
              <div
                className="absolute bottom-0 w-full rounded-t-sm transition-all duration-500"
                style={{
                  height: `${barHeight}%`,
                  backgroundColor: item.color || defaultColor,
                  opacity: 0.85,
                }}
              />
            </div>
            <span className="text-[9px] sm:text-[11px] text-muted-foreground truncate w-full text-center">
              {item.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
