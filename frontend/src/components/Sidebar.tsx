'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Target, MessageCircle, TrendingUp, Settings, DollarSign, Menu, X } from 'lucide-react';
import { useState } from 'react';

const nav = [
  { href: '/',         label: 'Dashboard', icon: Home },
  { href: '/goals',    label: 'Goals',     icon: Target },
  { href: '/coach',    label: 'AI Coach',  icon: MessageCircle },
  { href: '/invest',   label: 'Invest',    icon: TrendingUp },
  { href: '/settings', label: 'Settings',  icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-[#111827] border border-[#1f2937] text-white"
        onClick={() => setOpen(!open)}
        aria-label="Toggle menu"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Backdrop */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-30 bg-black/60"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-64 z-40 flex flex-col
          bg-[#0f1629] border-r border-[#1f2937]
          transform transition-transform duration-300
          ${open ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-[#1f2937]">
          <div className="w-9 h-9 rounded-xl bg-[#10b981] flex items-center justify-center">
            <DollarSign size={20} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-white text-lg leading-none">FinMate</p>
            <p className="text-xs text-gray-400 mt-0.5">50/30/20 Budget</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {nav.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium
                  transition-all duration-200
                  ${active
                    ? 'bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20'
                    : 'text-gray-400 hover:text-white hover:bg-[#1f2937]/60'
                  }
                `}
              >
                <Icon size={18} />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#1f2937]">
          <p className="text-xs text-gray-500">FinMate v2.0</p>
          <p className="text-xs text-gray-600 mt-0.5">Built for college students</p>
        </div>
      </aside>
    </>
  );
}
