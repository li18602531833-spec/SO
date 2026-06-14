'use client';

import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, ShoppingCart, BarChart3, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';

const reportTypes = [
  {
    key: 'sales',
    icon: TrendingUp,
    href: '/dashboard/reports/sales',
    color: 'text-green-600 bg-green-100 dark:bg-green-900/30',
  },
  {
    key: 'purchase',
    icon: ShoppingCart,
    href: '/dashboard/reports/purchase',
    color: 'text-blue-600 bg-blue-100 dark:bg-blue-900/30',
  },
  {
    key: 'profit',
    icon: BarChart3,
    href: '/dashboard/reports/profit',
    color: 'text-purple-600 bg-purple-100 dark:bg-purple-900/30',
  },
  {
    key: 'inventory',
    icon: Package,
    href: '/dashboard/reports/inventory',
    color: 'text-amber-600 bg-amber-100 dark:bg-amber-900/30',
  },
] as const;

export default function ReportsPage() {
  const t = useTranslations();
  const router = useRouter();
  const locale = useLocale();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold">{t('reports.title')}</h1>
        <p className="text-muted-foreground mt-1">{t('reports.description')}</p>
      </div>

      {/* Report Type Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {reportTypes.map((report) => {
          const Icon = report.icon;
          return (
            <Card
              key={report.key}
              className="cursor-pointer transition-all hover:shadow-lg hover:border-primary/50"
              onClick={() => router.push(`/${locale}${report.href}`)}
            >
              <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className={`p-3 rounded-xl ${report.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg">
                    {t(`reports.types.${report.key}.title`)}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    {t(`reports.types.${report.key}.description`)}
                  </p>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-2 text-sm text-primary">
                  <span>{t('reports.viewReport')}</span>
                  <span className="rtl:rotate-180">→</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Summary */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t('reports.quickSummary.lastMonthSales')}</p>
              <p className="text-2xl font-bold">AED 567,890</p>
              <p className="text-xs text-green-600">↑ 12.5% {t('reports.quickSummary.vsLastMonth')}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t('reports.quickSummary.lastMonthPurchases')}</p>
              <p className="text-2xl font-bold">AED 345,600</p>
              <p className="text-xs text-red-600">↓ 3.2% {t('reports.quickSummary.vsLastMonth')}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{t('reports.quickSummary.grossProfit')}</p>
              <p className="text-2xl font-bold">AED 222,290</p>
              <p className="text-xs text-green-600">39.1% {t('reports.quickSummary.margin')}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
