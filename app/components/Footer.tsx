import Link from 'next/link';
import { Mail, Phone, MapPin } from 'lucide-react';

const SHOP_LINKS = [
  { href: '/menu', label: 'All Products' },
  { href: '/menu?category=Dresses', label: 'Dresses' },
  { href: '/menu?category=Bags', label: 'Bags' },
  { href: '/menu?category=Shoes', label: 'Shoes' },
];

const COMPANY_LINKS = [
  { href: '/about', label: 'About' },
  { href: '/my-orders', label: 'Track Order' },
  { href: '/checkout', label: 'Checkout' },
];

const SUPPORT_LINKS = [
  { href: '/about', label: 'Contact' },
  { href: '/about', label: 'Shipping' },
  { href: '/about', label: 'Returns' },
];

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink-900 text-ink-300">
      <div className="container-page py-12 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-baseline gap-1.5">
              <span className="text-lg font-semibold tracking-tight text-white">
                Tayo&apos;s
              </span>
              <span className="text-lg font-semibold tracking-tight text-brand-400">
                Store
              </span>
            </Link>
            <p className="mt-4 text-sm text-ink-400 leading-relaxed max-w-xs">
              Curated products, secure checkout, and delivery across Nigeria.
            </p>
            <div className="mt-5 flex items-center gap-3 text-sm text-ink-400">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                Open
              </span>
              <span className="text-ink-600" aria-hidden="true">·</span>
              <span>Mon–Sat, 9am–6pm</span>
            </div>
          </div>

          {/* Shop */}
          <nav aria-label="Shop">
            <h3 className="text-sm font-semibold text-white mb-4">Shop</h3>
            <ul className="space-y-2.5 text-sm">
              {SHOP_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-ink-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Company">
            <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm">
              {COMPANY_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-ink-400 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="tel:+2348163126734"
                  className="flex items-start gap-3 text-ink-400 hover:text-white transition-colors"
                >
                  <Phone size={16} className="text-brand-400 flex-shrink-0 mt-0.5" />
                  <span>+234 816 312 6734</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:hello@tayosstore.com"
                  className="flex items-start gap-3 text-ink-400 hover:text-white transition-colors"
                >
                  <Mail size={16} className="text-brand-400 flex-shrink-0 mt-0.5" />
                  <span>hello@tayosstore.com</span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-ink-400">
                <MapPin size={16} className="text-brand-400 flex-shrink-0 mt-0.5" />
                <span>Lagos, Nigeria</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-8 border-t border-ink-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-sm text-ink-500">
          <p>© {year} Tayo&apos;s Store. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            <span>Built by</span>
            <span className="text-ink-400 font-medium">OshilaTech</span>
          </p>
        </div>
      </div>
    </footer>
  );
};