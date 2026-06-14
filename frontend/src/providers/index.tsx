'use client';

import { ReactNode } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { useLocale } from 'next-intl';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

interface ProvidersProps {
  children: ReactNode;
  locale?: string;
}

export async function getServerMessages(locale: string) {
  try {
    return await getMessages({ locale });
  } catch {
    return {};
  }
}

export function Providers({ children, locale }: ProvidersProps) {
  const currentLocale = locale || useLocale();

  return (
    <QueryClientProvider client={queryClient}>
      <NextIntlClientProvider locale={currentLocale}>
        {children}
      </NextIntlClientProvider>
    </QueryClientProvider>
  );
}
