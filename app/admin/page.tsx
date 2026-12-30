'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getProducts } from '@/app/services/productService';
import { getOrders } from '@/app/services/orderService';
import { AdminSidebar } from '@/app/components/admin/AdminSidebar';
import { Package, ShoppingBag, Plus, Clock, TrendingUp, ArrowRight, List } from 'lucide-react';

const STATUS_TONE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  processing: 'bg-blue-50 text-blue-700 border-blue-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-ink-100 text-ink-600 border-ink-200',
};

export default function AdminDashboard() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    revenue: 0,
    pendingOrders: 0,
  });
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      setIsAuthenticated(true);
      fetchStats();
    } else {
      router.push('/admin');
    }
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [products, orders] = await Promise.all([getProducts(), getOrders()]);
      const orderList = orders.success ? orders.orders : [];
      setStats({
        products: products.success ? products.products.length : 0,
        orders: orderList.length,
        revenue: orderList.reduce((sum, o) => sum + (o.total || 0), 0),
        pendingOrders: orderList.filter((o: any) => o.status === 'pending').length,
      });
      setRecentOrders(orderList.slice(0, 5));
    } catch {
      // leave zeros
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    router.push('/admin');
  };

  if (!isAuthenticated) return null;

  const statCards = [
    { label: 'Products', value: stats.products, icon: Package, tone: 'text-ink-700 bg-ink-100' },
    { label: 'Orders', value: stats.orders, icon: ShoppingBag, tone: 'text-ink-700 bg-ink-100' },
    { label: 'Revenue', value: `₦${stats.revenue.toLocaleString()}`, icon: TrendingUp, tone: 'text-emerald-700 bg-emerald-50' },
    { label: 'Pending orders', value: stats.pendingOrders, icon: Clock, tone: 'text-amber-700 bg-amber-50' },
  ];

  const quickActions = [
    { title: 'Add product', description: 'Create a new listing', icon: Plus, href: '/admin-products' },
    { title: 'All products', description: 'Edit or remove listings', icon: List, href: '/admin-products/list' },
    { title: 'Orders', description: 'Update order status', icon: ShoppingBag, href: '/admin-orders' },
  ];

  return (
    <div className="min-h-screen bg-canvas">
      <AdminSidebar onLogout={handleLogout} />

      <main className="lg:ml-64 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-ink-900">Dashboard</h1>
            <p className="mt-1 text-sm text-ink-500">Store overview and recent activity.</p>
          </div>

          {/* Stats */}
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-surface rounded-xl border border-border p-5">
                  <div className="h-4 w-20 bg-ink-100 rounded animate-pulse" />
                  <div className="h-7 w-24 bg-ink-100 rounded mt-3 animate-pulse" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {statCards.map((s) => (
                <div key={s.label} className="bg-surface rounded-xl border border-border p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-medium text-ink-500 uppercase tracking-wide">
                      {s.label}
                    </p>
                    <span className={`p-1.5 rounded-md ${s.tone}`}>
                      <s.icon size={14} />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-semibold text-ink-900 tabular-nums">
                    {s.value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Quick actions */}
          <h2 className="text-sm font-semibold text-ink-900 uppercase tracking-wide mb-3">
            Quick actions
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {quickActions.map((a) => (
              <Link
                key={a.href}
                href={a.href}
                className="group bg-surface rounded-xl border border-border p-5 hover:border-brand-200 hover:shadow-soft transition-all"
              >
                <div className="flex items-center gap-3">
                  <span className="p-2 rounded-lg bg-brand-50 text-brand-600">
                    <a.icon size={18} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-ink-900 group-hover:text-brand-700 transition-colors">
                      {a.title}
                    </p>
                    <p className="text-xs text-ink-500">{a.description}</p>
                  </div>
                  <ArrowRight size={14} className="text-ink-400 group-hover:text-brand-600 transition-colors" />
                </div>
              </Link>
            ))}
          </div>

          {/* Recent orders */}
          <div className="bg-surface rounded-xl border border-border overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink-900">Recent orders</h2>
              <Link
                href="/admin-orders"
                className="text-sm font-medium text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
              >
                View all
                <ArrowRight size={14} />
              </Link>
            </div>

            {loading ? (
              <div className="p-5 space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-ink-100 rounded animate-pulse" />
                ))}
              </div>
            ) : recentOrders.length === 0 ? (
              <div className="p-10 text-center">
                <ShoppingBag size={28} className="text-ink-300 mx-auto mb-2" />
                <p className="text-sm text-ink-600 font-medium">No orders yet</p>
                <p className="text-xs text-ink-500 mt-1">
                  Orders will appear here once customers check out.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentOrders.map((o: any) => (
                  <li key={o.id} className="px-5 py-3.5 flex items-center gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink-900 tabular-nums">
                        {o.orderNumber || '—'}
                      </p>
                      <p className="text-xs text-ink-500 truncate">
                        {o.customer?.name || '—'} · {o.items?.length || 0} items
                      </p>
                    </div>
                    <span
                      className={`inline-flex px-2 py-0.5 text-[11px] font-medium rounded-full border ${
                        STATUS_TONE[o.status] || STATUS_TONE.pending
                      }`}
                    >
                      {o.status || 'pending'}
                    </span>
                    <span className="text-sm font-semibold text-ink-900 tabular-nums w-24 text-right">
                      ₦{(o.total || 0).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}