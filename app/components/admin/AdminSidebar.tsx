'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  Plus,
  List,
  ShoppingBag,
  LogOut,
  Menu,
  X,
} from 'lucide-react';

interface AdminSidebarProps {
  onLogout: () => void;
}

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin-products', label: 'Add product', icon: Plus },
  { href: '/admin-products/list', label: 'All products', icon: List },
  { href: '/admin-orders', label: 'Orders', icon: ShoppingBag },
];

export const AdminSidebar = ({ onLogout }: AdminSidebarProps) => {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    if (!isMobileOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileOpen]);

  const isActive = (path: string) =>
    pathname === path || pathname?.startsWith(path + '/');

  return (
    <>
      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setIsMobileOpen((v) => !v)}
        aria-label={isMobileOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={isMobileOpen}
        className="lg:hidden fixed top-5 left-4 z-50 p-2 bg-surface rounded-lg border border-border shadow-soft"
      >
        {isMobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-ink-900/40 z-30"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full w-64 bg-surface border-r border-border z-40 transition-transform duration-200 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Brand */}
          <div className="px-5 py-5 border-b border-border">
            <Link href="/admin/dashboard" className="flex items-baseline gap-1.5">
              <span className="text-base font-semibold text-ink-900">Tayo&apos;s</span>
              <span className="text-base font-semibold text-brand-600">Store</span>
            </Link>
            <p className="text-xs text-ink-500 mt-0.5">Admin</p>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-3" aria-label="Admin navigation">
            <ul className="space-y-0.5">
              {NAV_ITEMS.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setIsMobileOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-colors ${
                        active
                          ? 'bg-brand-50 text-brand-700 font-medium'
                          : 'text-ink-600 hover:bg-ink-50 hover:text-ink-900'
                      }`}
                    >
                      <item.icon size={16} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Logout */}
          <div className="p-3 border-t border-border">
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-3 w-full px-3 py-2.5 text-sm rounded-lg text-ink-600 hover:bg-red-50 hover:text-red-600 transition-colors"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};