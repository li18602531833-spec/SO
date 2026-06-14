'use client';

import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useDirection } from '@/hooks/useDirection';

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const direction = useDirection();

  return (
    <div className="flex h-screen" dir={direction}>
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-auto p-6 bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
