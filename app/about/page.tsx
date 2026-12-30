'use client';

import { motion } from 'framer-motion';
import { Heart, Shield, Truck, MessageCircle } from 'lucide-react';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { CartDrawer } from '@/app/components/CartDrawer';

const VALUES = [
  {
    icon: Shield,
    title: 'Carefully chosen',
    body: 'Every item in the store is selected by hand. If we do not use it ourselves, we do not sell it.',
  },
  {
    icon: Truck,
    title: 'Reliable delivery',
    body: 'Orders are packed and dispatched quickly, with tracking shared over WhatsApp until it reaches you.',
  },
  {
    icon: Heart,
    title: 'Honest pricing',
    body: 'No inflated prices and no hidden fees at checkout. What you see is what you pay.',
  },
  {
    icon: MessageCircle,
    title: 'Real support',
    body: 'Questions before or after an order? Message us on WhatsApp and a real person will reply.',
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main className="pt-24 pb-20 bg-canvas">
        {/* Intro */}
        <section className="py-12 sm:py-16">
          <div className="container-page max-w-3xl text-center">
            <p className="text-sm font-medium text-brand-600 uppercase tracking-wide">
              About
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-ink-900">
              A small store, run properly.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-ink-600 leading-relaxed">
              Tayo&apos;s Store started with a simple idea: make it easy to buy
              good products online without the noise. We keep the catalogue
              short, the photos honest, and the checkout quick.
            </p>
          </div>
        </section>

        {/* Values */}
        <section className="py-12 sm:py-16 bg-surface border-y border-border">
          <div className="container-page">
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {VALUES.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{ delay: i * 0.05, duration: 0.35 }}
                  className="p-5 rounded-xl border border-border bg-surface"
                >
                  <div className="w-10 h-10 rounded-lg bg-brand-50 flex items-center justify-center mb-4">
                    <v.icon size={18} className="text-brand-600" />
                  </div>
                  <h3 className="text-base font-semibold text-ink-900">{v.title}</h3>
                  <p className="mt-2 text-sm text-ink-600 leading-relaxed">{v.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-12 sm:py-16">
          <div className="container-page max-w-3xl">
            <div className="rounded-xl border border-border bg-surface p-8 sm:p-10">
              <h2 className="text-xl sm:text-2xl font-semibold text-ink-900">
                What we&apos;re building
              </h2>
              <p className="mt-4 text-ink-600 leading-relaxed">
                The goal is straightforward: a reliable place to buy the things
                you need, backed by real customer service. No gimmicks, no
                countdown timers, no fake discounts. Just products we stand
                behind and a process that respects your time.
              </p>
              <div className="mt-6 pt-6 border-t border-border flex flex-wrap gap-x-8 gap-y-3 text-sm">
                <div>
                  <span className="text-ink-500">Based in</span>
                  <span className="ml-2 font-medium text-ink-900">Lagos, Nigeria</span>
                </div>
                <div>
                  <span className="text-ink-500">Payments</span>
                  <span className="ml-2 font-medium text-ink-900">Paystack</span>
                </div>
                <div>
                  <span className="text-ink-500">Support</span>
                  <span className="ml-2 font-medium text-ink-900">WhatsApp</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}