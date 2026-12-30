'use client';

import { useState } from 'react';
import Link from 'next/link';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/app/lib/firebase';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { Search, ArrowRight, Package } from 'lucide-react';

const STATUS_TONE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-ink-100 text-ink-600 border-ink-200',
};

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const searchOrders = async (e: React.FormEvent) => {
    e.preventDefault();
    const term = searchTerm.trim();
    if (!term) {
      setError('Enter an order number or email address.');
      return;
    }
    setError('');
    setLoading(true);
    setSearched(true);

    try {
      const snapshot = await getDocs(collection(db, 'orders'));
      const lower = term.toLowerCase();
      const results: any[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        const orderNumber = String(data.orderNumber || '').toLowerCase();
        const email = String(data.customer?.email || '').toLowerCase();
        const phone = String(data.customer?.phone || '').trim();
        if (orderNumber === lower || email === lower || phone === term) {
          results.push({ id: d.id, ...data });
        }
      });
      setOrders(results);
    } catch {
      setError('Could not search orders. Please try again.');
    }
    setLoading(false);
  };

  return (
    <>
      <Header />
      <main className="pt-24 pb-20 min-h-screen bg-canvas">
        <div className="container-page max-w-3xl">
          <div className="mb-6">
            <h1 className="text-3xl font-semibold tracking-tight text-ink-900">Orders</h1>
            <p className="mt-1.5 text-ink-500">
              Look up your orders by order number, email, or phone.
            </p>
          </div>

          {/* Search */}
          <form
            onSubmit={searchOrders}
            className="bg-surface rounded-xl border border-border p-5 mb-6"
          >
            <label htmlFor="order-search" className="block text-sm font-medium text-ink-800 mb-2">
              Find an order
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
                />
                <input
                  id="order-search"
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="e.g. TAY-1234, or your email"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-border bg-surface focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50 transition-colors whitespace-nowrap"
              >
                {loading ? 'Searching…' : 'Find orders'}
              </button>
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-600" role="alert">{error}</p>
            )}
          </form>

          {/* Results */}
          {searched && (
            <div className="bg-surface rounded-xl border border-border">
              <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink-900">
                  {loading
                    ? 'Searching…'
                    : `${orders.length} ${orders.length === 1 ? 'order' : 'orders'} found`}
                </h2>
              </div>

              {loading ? (
                <div className="p-5 space-y-3">
                  {[1, 2].map((i) => (
                    <div key={i} className="h-20 bg-ink-100 rounded-lg animate-pulse" />
                  ))}
                </div>
              ) : orders.length === 0 ? (
                <div className="p-10 text-center">
                  <Package size={32} className="text-ink-300 mx-auto mb-3" />
                  <p className="text-ink-700 font-medium">No orders found</p>
                  <p className="text-sm text-ink-500 mt-1">
                    Double-check the order number or email and try again.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-border">
                  {orders.map((order) => (
                    <li key={order.id}>
                      <Link
                        href={`/order/${order.orderNumber}`}
                        className="block p-5 hover:bg-ink-50 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ink-900 tabular-nums">
                              {order.orderNumber}
                            </p>
                            <p className="text-xs text-ink-500 mt-0.5">
                              {order.createdAt?.toDate?.()?.toLocaleDateString?.() || '—'}
                              {' · '}
                              {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
                            </p>
                          </div>
                          <div className="text-right flex-shrink-0">
                            <p className="text-sm font-semibold text-ink-900 tabular-nums">
                              ₦{(order.total || 0).toLocaleString()}
                            </p>
                            <span
                              className={`inline-flex mt-1.5 px-2 py-0.5 text-[11px] font-medium rounded-full border ${
                                STATUS_TONE[order.status] || STATUS_TONE.pending
                              }`}
                            >
                              {order.status || 'pending'}
                            </span>
                          </div>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-600">
                          View order
                          <ArrowRight size={14} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}