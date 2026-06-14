'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import { useDirection } from '@/hooks/useDirection';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  ShoppingCart,
  TrendingUp,
  Package,
  BarChart3,
  Settings,
  ChevronRight,
  Building2,
  Plus,
  Users,
} from 'lucide-react';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, labelKey: 'nav.dashboard' },
  { href: '/dashboard/purchases', icon: ShoppingCart, labelKey: 'nav.purchases', children: [
    { href: '/dashboard/purchases', icon: ShoppingCart, labelKey: 'purchases.list.title' },
    { href: '/dashboard/purchases/new', icon: Plus, labelKey: 'purchases.list.newOrder' },
    { href: '/dashboard/purchases/suppliers', icon: Building2, labelKey: 'purchases.suppliers.title' },
  ]},
  { href: '/dashboard/sales', icon: TrendingUp, labelKey: 'nav.sales', children: [
    { href: '/dashboard/sales', icon: TrendingUp, labelKey: 'sales.title' },
    { href: '/dashboard/sales/new', icon: Plus, labelKey: 'sales.newOrder' },
    { href: '/dashboard/sales/customers', icon: Users, labelKey: 'sales.customers.title' },
  ]},
  { href: '/dashboard/inventory', icon: Package, labelKey: 'nav.inventory' },
  { href: '/dashboard/reports', icon: BarChart3, labelKey: 'nav.reports' },
  { href: '/dashboard/settings', icon: Settings, labelKey: 'nav.settings' },
];

export function Sidebar() {
  const t = useTranslations();
  const pathname = usePathname();
  const locale = useLocale();
  const direction = useDirection();
  const isRtl = direction === 'rtl';

  return (
    <aside
      className={cn(
        'flex flex-col h-screen bg-card border-e transition-colors duration-200'
      )}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b">
        <Link href={`/${locale}/dashboard`} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">B</span>
          </div>
          <span className="font-semibold text-xl">BazaarFlow</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === `/${locale}${item.href}` || pathname.startsWith(`/${locale}${item.href}/`);
          const Icon = item.icon;

          // Items with sub-navigation
          if (item.children && isActive) {
            return (
              <div key={item.href}>
                <Link
                  href={`/${locale}${item.href}`}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                    'hover:bg-accent hover:text-accent-foreground',
                    isActive
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-muted-foreground'
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span>{t(item.labelKey)}</span>
                  <ChevronRight
                    className={cn(
                      'w-4 h-4 ms-auto',
                      isRtl && 'rotate-180'
                    )}
                  />
                </Link>
                {/* Sub-navigation */}
                <div className="ms-6 mt-1 space-y-1">
                  {item.children.map((child) => {
                    const childIsActive = pathname === `/${locale}${child.href}`;
                    const ChildIcon = child.icon;

                    return (
                      <Link
                        key={child.href}
                        href={`/${locale}${child.href}`}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm',
                          'hover:bg-accent hover:text-accent-foreground',
                          childIsActive
                            ? 'bg-primary/10 text-primary font-medium'
                            : 'text-muted-foreground'
                        )}
                      >
                        <ChildIcon className="w-4 h-4" />
                        <span>{t(child.labelKey)}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={`/${locale}${item.href}`}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                'hover:bg-accent hover:text-accent-foreground',
                isActive
                  ? 'bg-primary/10 text-primary font-medium'
                  : 'text-muted-foreground'
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{t(item.labelKey)}</span>
              {isActive && !item.children && (
                <ChevronRight
                  className={cn(
                    'w-4 h-4 ms-auto',
                    isRtl && 'rotate-180'
                  )}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4 border-t">
        <p className="text-xs text-muted-foreground text-center">
          BazaarFlow ERP v1.0.0
        </p>
      </div>
    </aside>
  );
}
