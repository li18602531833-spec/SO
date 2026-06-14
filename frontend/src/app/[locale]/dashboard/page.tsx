'use client';

import { useTranslations } from 'next-intl';
import { useAppStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Package, ShoppingCart, AlertTriangle, Clock } from 'lucide-react';

// Mock data for demo
const mockStats = {
  todaySales: 125680,
  todayPurchases: 45600,
  inventoryAlerts: 8,
  pendingOrders: 23,
  salesChange: 12.5,
  purchasesChange: -3.2,
};

const mockRecentOrders = [
  { id: 'ORD-001', customer: 'Ahmed Trading', amount: 12500, status: 'pending', date: '2024-01-15' },
  { id: 'ORD-002', customer: 'Gulf Electronics', amount: 45000, status: 'processing', date: '2024-01-15' },
  { id: 'ORD-003', customer: 'Desert Imports', amount: 8900, status: 'completed', date: '2024-01-14' },
  { id: 'ORD-004', customer: 'Dubai Retail Co', amount: 23000, status: 'pending', date: '2024-01-14' },
];

const mockTopProducts = [
  { name: 'iPhone 15 Pro', sales: 156, revenue: 234000 },
  { name: 'Samsung Galaxy S24', sales: 89, revenue: 133500 },
  { name: 'MacBook Air M3', sales: 45, revenue: 180000 },
  { name: 'AirPods Pro 2', sales: 234, revenue: 70200 },
];

const orderStatusLabels: Record<string, string> = {
  pending: 'Pending',
  processing: 'Processing',
  completed: 'Completed',
};

export default function DashboardPage() {
  const t = useTranslations();
  const { currency } = useAppStore();

  const StatCard = ({
    title,
    value,
    change,
    icon: Icon,
    isPositive = true,
  }: {
    title: string;
    value: number;
    change: number;
    icon: React.ElementType;
    isPositive?: boolean;
  }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">
          {typeof value === 'number' && value > 1000
            ? formatCurrency(value, currency)
            : value}
        </div>
        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
          {isPositive ? (
            <TrendingUp className="h-3 w-3 text-green-500" />
          ) : (
            <TrendingDown className="h-3 w-3 text-red-500" />
          )}
          <span className={isPositive ? 'text-green-500' : 'text-red-500'}>
            {isPositive ? '+' : ''}{change}%
          </span>
          {t('dashboard.vsYesterday')}
        </p>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground mt-1">
          {t('dashboard.welcome') || "Welcome back! Here's what's happening today."}
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title={t('dashboard.todaySales')}
          value={mockStats.todaySales}
          change={mockStats.salesChange}
          icon={TrendingUp}
          isPositive={true}
        />
        <StatCard
          title={t('dashboard.todayPurchases')}
          value={mockStats.todayPurchases}
          change={mockStats.purchasesChange}
          icon={ShoppingCart}
          isPositive={false}
        />
        <StatCard
          title={t('dashboard.inventoryAlerts')}
          value={mockStats.inventoryAlerts}
          change={0}
          icon={AlertTriangle}
        />
        <StatCard
          title={t('dashboard.pendingOrders')}
          value={mockStats.pendingOrders}
          change={0}
          icon={Clock}
        />
      </div>

      {/* Charts and Tables Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        {/* Recent Orders */}
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>{t('dashboard.recentOrders')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockRecentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-3 rounded-lg border"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <ShoppingCart className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{order.customer}</p>
                      <p className="text-sm text-muted-foreground">{order.id}</p>
                    </div>
                  </div>
                  <div className="text-end">
                    <p className="font-medium">{formatCurrency(order.amount, currency)}</p>
                    <span
                      className={`inline-block px-2 py-0.5 text-xs rounded-full ${
                        order.status === 'completed'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : order.status === 'processing'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                      }`}
                    >
                      {orderStatusLabels[order.status] || order.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>{t('dashboard.topProducts')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {mockTopProducts.map((product, index) => (
                <div key={product.name} className="flex items-center gap-4">
                  <span className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium">
                    {index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {product.sales} {t('dashboard.sold')}
                    </p>
                  </div>
                  <p className="font-medium">{formatCurrency(product.revenue, currency)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Alerts */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            {t('dashboard.inventoryAlerts')}
          </CardTitle>
          <span className="px-2 py-1 bg-destructive/10 text-destructive text-sm rounded-full">
            {mockStats.inventoryAlerts} {t('dashboard.items') || 'items'}
          </span>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-4">
            {[
              { name: 'iPhone 14 Case', stock: 5, min: 20 },
              { name: 'USB-C Cable', stock: 12, min: 50 },
              { name: 'Screen Protector', stock: 8, min: 30 },
              { name: 'Wireless Charger', stock: 3, min: 15 },
            ].map((item) => (
              <div
                key={item.name}
                className="p-3 rounded-lg border border-destructive/20 bg-destructive/5"
              >
                <p className="font-medium text-sm">{item.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Stock: <span className="text-destructive font-medium">{item.stock}</span> / Min: {item.min}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
