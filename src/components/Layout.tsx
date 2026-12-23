import type { ReactNode } from 'react';
import { Footer } from '@/src/components/Footer';
import { Header } from '@/src/components/Header';
import { Toast } from '@/src/components/Toast';

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9F7] text-[#191C1A] dark:bg-[#131715] dark:text-[#F1F4F0]">
      <Header />
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10 md:py-14">
        {children}
      </main>
      <Footer />
      <Toast />
    </div>
  );
}
