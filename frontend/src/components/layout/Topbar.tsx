'use client';

import { useTranslations } from 'next-intl';
import { useDirection, useLanguageSwitch } from '@/hooks/useDirection';
import { useAppStore } from '@/store/useStore';
import { locales, localeNames, type Locale } from '@/i18n';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Globe, DollarSign, LogOut, User, ChevronDown } from 'lucide-react';

export function Topbar() {
  const t = useTranslations();
  const direction = useDirection();
  const isRtl = direction === 'rtl';
  const { locale, switchLanguage } = useLanguageSwitch();
  const { currency, setCurrency } = useAppStore();

  return (
    <header className="h-16 bg-card border-b flex items-center justify-between px-4">
      {/* Start side - Search placeholder */}
      <div className="flex items-center gap-4">
        <div className="relative">
          <input
            type="search"
            placeholder={t('common.search')}
            className="w-64 h-10 ps-10 pe-4 rounded-lg border bg-background text-sm"
            dir={direction}
          />
          <svg
            className={cn(
              'absolute top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground',
              isRtl ? 'end-3' : 'start-3'
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
      </div>

      {/* End side - Controls */}
      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">{localeNames[locale as Locale]}</span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? 'start' : 'end'}>
            <DropdownMenuLabel>{t('language.zh')} / {t('language.en')} / {t('language.ar')}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {locales.map((loc) => (
              <DropdownMenuItem
                key={loc}
                onClick={() => switchLanguage(loc)}
                className={cn(locale === loc && 'bg-accent')}
              >
                {localeNames[loc]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Currency Switcher */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="gap-2">
              <DollarSign className="w-4 h-4" />
              <span>{currency}</span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? 'start' : 'end'}>
            <DropdownMenuItem
              onClick={() => setCurrency('CNY')}
              className={cn(currency === 'CNY' && 'bg-accent')}
            >
              {t('currency.CNY')}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => setCurrency('AED')}
              className={cn(currency === 'AED' && 'bg-accent')}
            >
              {t('currency.AED')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 ms-2">
              <Avatar className="w-8 h-8">
                <AvatarImage src="" />
                <AvatarFallback>{t('user.admin').charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="hidden sm:inline">{t('user.admin')}</span>
              <ChevronDown className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align={isRtl ? 'start' : 'end'} className="w-48">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span>{t('user.adminUser')}</span>
                <span className="text-xs font-normal text-muted-foreground">{t('user.adminEmail')}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>
              <User className="w-4 h-4 me-2" />
              {t('user.profile')}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive">
              <LogOut className="w-4 h-4 me-2" />
              {t('common.logout')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
