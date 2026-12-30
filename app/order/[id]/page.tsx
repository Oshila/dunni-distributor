'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/app/lib/firebase';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { CheckCircle, Package, Truck, Clock, XCircle, ArrowLeft, SearchX } from 'lucide-react';

type Status = 'pending' | 'processing' | 'completed' | 'cancelled';

const STATUS_ORDER: Status[] = ['pending', 'processing', 'completed'];

const STATUS_META: Record<Status, { label: string; icon: any; tone: string }> = {
  pending: { label: 'Order placed', icon: Clock, tone: 'text-amber-600 bg-amber-50 border-amber-200' },
  processing: { label: 'Processing', icon: Package, tone: 'text-blue-600 bg-blue-50 border-blue-200' },
  completed: { label: 'Completed', icon: CheckCircle, tone: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
  cancelled: { label: 'Cancelled', icon: XCircle, tone: 'text-red-600 bg-red-50 border-red-200' },
};

export default function OrderTrackingPage() {
  const params = useParams();
  const orderNumber = String(params.id || '');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchOrder = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'orders'));
        let found: any = null;
        snapshot.forEach((d) => {
          const data = d.data();
          if (
            data.orderNumber &&
            String(data.orderNumber).toLowerCase() === orderNumber.toLowerCase()
          ) {
            found = { id: d.id, ...data };
          }
        });
        if (!cancelled) setOrder(found);
      } catch {
        if (!cancelled) setOrder(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    if (orderNumber) fetchOrder();
    else setLoading(false);
    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="pt-24 pb-20 min-h-screen bg-canvas">
          <div className="container-page max-w-3xl">
            <div className="bg-surface rounded-xl border border-border p-8 animate-pulse space-y-4">
              <div className="h-6 bg-ink-100 rounded w-1/2" />
              <div className="h-4 bg-ink-100 rounded w-1/3" />
              <div className="h-24 bg-ink-100 rounded" />
              <div className="h-16 bg-ink-100 rounded" />
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (!order) {
    return (
      <>
        <Header />
        <main className="pt-24 pb-20 min-h-screen bg-canvas">
          <div className="container-page max-w-md text-center py-16">
            <div className="w-14 h-14 rounded-full bg-ink-100 flex items-center justify-center mx-auto mb-4">
              <SearchX size={24} className="text-ink-400" />
            </div>
            <h1 className="text-xl font-semibold text-ink-900">Order not found</h1>
            <p className="mt-1.5 text-ink-500">
              We couldn&apos;t find an order matching <span className="font-mono">{orderNumber}</span>.
            </p>
            <Link
              href="/my-orders"
              className="mt-6 inline-flex items-center px-4 py-2.5 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
            >
              Search your orders
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  const status: Status = (order.status as Status) || 'pending';
  const isCancelled = status === 'cancelled';
  const currentIndex = isCancelled ? -1 : STATUS_ORDER.indexOf(status);
  const steps = STATUS_ORDER.map((s) => STATUS_META[s]);

  return (
    <>
      <Header />
      <main className="pt-24 pb-20 min-h-screen bg-canvas">
        <div className="container-page max-w-3xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-ink-600 hover:text-ink-900 transition-colors mb-6"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <div className="bg-surface rounded-xl border border-border shadow-soft">
            {/* Header */}
            <div className="p-6 sm:p-8 border-b border-border">
              <p className="text-xs uppercase tracking-wide text-ink-500">Order</p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-ink-900 tabular-nums">
                {order.orderNumber}
              </h1>
              <p className="mt-1.5 text-sm text-ink-500">
                {order.createdAt?.toDate?.()?.toLocaleString?.() || 'Date unavailable'}
              </p>
            </div>

            {/* Status */}
            <div className="p-6 sm:p-8 border-b border-border">
              {isCancelled ? (
                <div className={`rounded-lg border p-4 flex items-center gap-3 ${STATUS_META.cancelled.tone}`}>
                  <XCircle size={20} />
                  <div>
                    <p className="text-sm font-medium">This order was cancelled</p>
                    <p className="text-xs opacity-80 mt-0.5">
                      Contact support if this was a mistake.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <ol className="grid grid-cols-3 gap-2">
                    {steps.map((step, i) => {
                      const done = i <= currentIndex;
                      const isCurrent = i === currentIndex;
                      const Icon = step.icon;
                      return (
                        <li key={i} className="flex flex-col items-center text-center">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                              done
                                ? 'bg-brand-600 border-brand-600 text-white'
                                : 'bg-surface border-ink-200 text-ink-300'
                            } ${isCurrent ? 'ring-4 ring-brand-100' : ''}`}
                          >
                            <Icon size={18} />
                          </div>
                          <p
                            className={`mt-2 text-xs sm:text-sm font-medium ${
                              done ? 'text-ink-900' : 'text-ink-400'
                            }`}
                          >
                            {step.label}
                          </p>
                        </li>
                      );
                    })}
                  </ol>
                  <div className="mt-6 h-1 bg-ink-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-brand-600 transition-all"
                      style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
                    />
                  </div>
                </>
              )}
            </div>

            {/* Items */}
            <div className="p-6 sm:p-8 border-b border-border">
              <h2 className="text-sm font-semibold text-ink-900 mb-3">Items</h2>
              <ul className="divide-y divide-border">
                {order.items?.map((item: any, i: number) => (
                  <li key={i} className="flex items-center gap-3 py-3">
                    <div className="w-12 h-12 rounded-md overflow-hidden bg-ink-100 flex-shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink-900 truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-500">
                        Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-ink-900 tabular-nums">
                      ₦{(item.price * item.quantity).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex items-center justify-between border-t border-border pt-4 mt-3">
                <span className="text-sm font-medium text-ink-700">Total</span>
                <span className="text-xl font-semibold text-ink-900 tabular-nums">
                  ₦{(order.total || 0).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Details */}
            <div className="p-6 sm:p-8 border-b border-border">
              <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ink-500">Customer</dt>
                  <dd className="mt-1 font-medium text-ink-900">{order.customer?.name || '—'}</dd>
                  <dd className="text-ink-600">{order.customer?.phone || '—'}</dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wide text-ink-500">Delivery address</dt>
                  <dd className="mt-1 text-ink-800">{order.customer?.address || '—'}</dd>
                </div>
                {order.paymentReference && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs uppercase tracking-wide text-ink-500">Payment reference</dt>
                    <dd className="mt-1 font-mono text-xs text-ink-700 break-all">
                      {order.paymentReference}
                    </dd>
                  </div>
                )}
                {order.notes && (
                  <div className="sm:col-span-2">
                    <dt className="text-xs uppercase tracking-wide text-ink-500">Notes</dt>
                    <dd className="mt-1 text-ink-700">{order.notes}</dd>
                  </div>
                )}
              </dl>
            </div>

            {/* Support */}
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-3">
              <a
                href={`https://wa.me/2348163126734?text=${encodeURIComponent(
                  `Hi, I'm checking on my order #${order.orderNumber}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-3 text-center text-sm font-medium rounded-lg border border-border text-ink-700 hover:bg-ink-50 transition-colors"
              >
                Contact support on WhatsApp
              </a>
              <Link
                href="/menu"
                className="flex-1 py-3 text-center text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                Continue shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}