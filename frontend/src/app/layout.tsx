import type { Metadata } from 'next';
import './globals.css';
import Sidebar from '@/components/Sidebar';

export const metadata: Metadata = {
  title: 'FinMate — College Finance Tracker',
  description: 'Track spending, hit goals, and build wealth with the 50/30/20 rule.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="flex min-h-screen bg-[#0a0f1e] text-white">
        <Sidebar />
        <main className="flex-1 ml-0 md:ml-64 min-h-screen">
          <div className="max-w-5xl mx-auto px-4 py-8">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
