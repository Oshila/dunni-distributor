'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ArrowRight, ShieldCheck, Truck, MessageCircle } from 'lucide-react';

const TRUST = [
  { icon: Truck, label: 'Nationwide delivery' },
  { icon: ShieldCheck, label: 'Secure Paystack checkout' },
  { icon: MessageCircle, label: 'WhatsApp support' },
];

export const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-canvas pt-28 sm:pt-32 pb-16 sm:pb-24">
      {/* Subtle brand wash — one soft radial, not three blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full bg-brand-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-brand-50 blur-3xl"
      />

      <div className="container-page relative">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Copy */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <p className="inline-flex items-center gap-2 text-xs font-medium text-brand-700 bg-brand-50 border border-brand-100 rounded-full px-3 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500" aria-hidden="true" />
              Tayo&apos;s Store
            </p>

            <h1 className="mt-5 text-[2.5rem] leading-[1.05] sm:text-6xl lg:text-[4.25rem] font-semibold tracking-tight text-ink-900">
              Good things,
              <br />
              <span className="text-brand-600">picked for you.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-ink-600 max-w-lg leading-relaxed">
              A short, honest catalogue of products we actually stand behind.
              Order in minutes, pay securely with Paystack, and we&apos;ll get
              it to your door.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                href="/menu"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-xl bg-brand-600 text-white hover:bg-brand-700 shadow-soft transition-colors"
              >
                Shop the collection
                <ArrowRight size={16} />
              </Link>
              <Link
                href="/about"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-semibold rounded-xl border border-ink-200 text-ink-800 hover:bg-ink-50 transition-colors"
              >
                Why Tayo&apos;s
              </Link>
            </div>

            {/* Trust row — inline pills, not a table */}
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-600">
              {TRUST.map((item) => (
                <li key={item.label} className="inline-flex items-center gap-1.5">
                  <item.icon size={15} className="text-brand-600" />
                  {item.label}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Visual */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="relative">
              {/* Main image — taller than wide, shop-like */}
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-ink-100 border border-border shadow-lift">
                <img
                  src="/images/test01.jpg"
                  alt="Featured product from Tayo's Store"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.src = '/images/placeholder.jpg';
                  }}
                />
              </div>

              {/* Overlapping card — gives depth, not a floating badge */}
              <div className="absolute -bottom-5 -left-5 sm:-left-6 bg-surface rounded-xl border border-border shadow-lift p-4 max-w-[220px]">
                <p className="text-xs uppercase tracking-wide text-ink-500">
                  This week
                </p>
                <p className="mt-1 text-sm font-semibold text-ink-900 leading-snug">
                  New pieces added to the shop
                </p>
                <Link
                  href="/menu"
                  className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
                >
                  See what&apos;s new
                  <ArrowRight size={14} />
                </Link>
              </div>

              {/* Small accent block — bottom right, balances the composition */}
              <div
                aria-hidden="true"
                className="absolute -bottom-6 -right-4 w-24 h-24 rounded-xl bg-brand-600 hidden sm:block"
              />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};