import type { ReactNode } from 'react';
import { Footer } from '@/src/components/Footer';
import { Header } from '@/src/components/Header';
import { Toast } from '@/src/components/Toast';

interface LayoutProps {
  children: ReactNode;
}

/**
 * Gabarit principal assemblé par composition (Header + children + Footer).
 */
export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F9F8F6] text-[#1A1918] dark:bg-[#141413] dark:text-[#F3F1ED]">
      <Header />
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10 md:py-14">
        {children}
      </main>
      <Footer />
      <Toast />
    </div>
  );
}
