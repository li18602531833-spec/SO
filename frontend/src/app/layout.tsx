import type { Metadata } from 'next';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'BazaarFlow - 中东多语言ERP系统',
  description: '中英阿三语、RTL支持、双币种(CNY/AED)的进销存管理系统',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
