'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { getDirection } from '@/lib/utils';

export function useDirection() {
  const locale = useLocale();
  const direction = getDirection(locale) as 'ltr' | 'rtl';
  return direction;
}

export function useLanguageSwitch() {
  const router = useRouter();
  const pathname = usePathname();
  const locale = useLocale();

  const switchLanguage = (newLocale: string) => {
    if (!pathname) return;
    const segments = pathname.split('/');
    segments[1] = newLocale;
    router.push(segments.join('/'));
  };

  return { locale, switchLanguage };
}
