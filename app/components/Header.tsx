'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { useCart } from '@/app/providers/CartProvider';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/menu', label: 'Shop' },
  { href: '/about', label: 'About' },
  { href: '/my-orders', label: 'Orders' },
];

export const Header = () => {
  const { itemCount, setIsOpen } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        isScrolled || isMobileMenuOpen
          ? 'bg-surface/95 backdrop-blur-md border-b border-border'
          : 'bg-transparent'
      }`}
    >
      <div className="container-page">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Wordmark */}
          <Link
            href="/"
            className="flex items-baseline gap-1.5 group"
            aria-label="Tayo's Store — home"
          >
            <span className="text-lg sm:text-xl font-semibold tracking-tight text-ink-900">
              Tayo&apos;s
            </span>
            <span className="text-lg sm:text-xl font-semibold tracking-tight text-brand-600">
              Store
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-3 py-2 text-sm font-medium text-ink-600 hover:text-ink-900 rounded-md transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Cart + mobile toggle */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              aria-label={`Open cart${itemCount > 0 ? `, ${itemCount} items` : ''}`}
              className="relative p-2.5 rounded-full hover:bg-ink-100 transition-colors"
            >
              <ShoppingBag size={20} className="text-ink-800" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-brand-600 text-white text-[11px] font-semibold rounded-full flex items-center justify-center leading-none">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen((v) => !v)}
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileMenuOpen}
              className="md:hidden p-2.5 rounded-full hover:bg-ink-100 transition-colors"
            >
              {isMobileMenuOpen ? (
                <X size={20} className="text-ink-800" />
              ) : (
                <Menu size={20} className="text-ink-800" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-surface border-b border-border">
          <nav className="container-page py-3" aria-label="Mobile">
            <ul className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-3 text-base font-medium text-ink-700 hover:text-ink-900 hover:bg-ink-50 rounded-md transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="pt-3 mt-2 border-t border-border">
              <Link
                href="/menu"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full py-3 bg-brand-600 text-white text-center font-medium rounded-lg hover:bg-brand-700 transition-colors"
              >
                Shop now
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};