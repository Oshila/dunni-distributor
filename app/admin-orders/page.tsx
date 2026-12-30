'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getOrders, updateOrderStatus } from '@/app/services/orderService';
import { AdminSidebar } from '@/app/components/admin/AdminSidebar';
import { ShoppingBag } from 'lucide-react';

export default function AdminOrdersPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      setIsAuthenticated(true);
      fetchOrders();
    } else {
      router.push('/admin');
    }
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    const result = await getOrders();
    if (result.success) setOrders(result.orders);
    setLoading(false);
  };

  const handleStatusUpdate = async (orderId: string, status: string) => {
    const result = await updateOrderStatus(orderId, status);
    if (result.success) fetchOrders();
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    router.push('/admin');
  };

  if (!isAuthenticated) return null;

  const statusStyles: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    processing: 'bg-blue-50 text-blue-700 border-blue-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    cancelled: 'bg-ink-100 text-ink-600 border-ink-200',
  };

  return (
    <div className="min-h-screen bg-canvas">
      <AdminSidebar onLogout={handleLogout} />

      <main className="lg:ml-64 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-semibold text-ink-900">Orders</h1>
            <p className="text-sm text-ink-500 mt-1">View and update order status.</p>
          </div>

          {loading ? (
            <div className="bg-surface rounded-xl border border-border p-12 text-center">
              <p className="text-sm text-ink-500">Loading orders…</p>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-surface rounded-xl border border-border p-12 text-center">
              <ShoppingBag size={40} className="text-ink-300 mx-auto mb-3" />
              <p className="text-ink-600 font-medium">No orders yet</p>
              <p className="text-sm text-ink-500 mt-1">Orders will appear here once customers check out.</p>
            </div>
          ) : (
            <div className="bg-surface rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-ink-50 border-b border-border">
                    <tr>
                      {['Order', 'Customer', 'Items', 'Total', 'Status', 'Date', ''].map((h) => (
                        <th
                          key={h}
                          className="px-5 py-3 text-left text-xs font-medium text-ink-500 uppercase tracking-wide"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {orders.map((order) => {
                      const date =
                        order.createdAt?.toDate?.()?.toLocaleDateString?.() || '—';
                      return (
                        <tr key={order.id} className="hover:bg-ink-50 transition-colors">
                          <td className="px-5 py-3.5 font-medium text-ink-900 tabular-nums">
                            {order.orderNumber || '—'}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-medium text-ink-900">{order.customer?.name || '—'}</p>
                            <p className="text-xs text-ink-500">{order.customer?.phone || ''}</p>
                          </td>
                          <td className="px-5 py-3.5 text-ink-600">
                            {order.items?.length || 0} items
                          </td>
                          <td className="px-5 py-3.5 font-semibold text-ink-900 tabular-nums">
                            ₦{(order.total || 0).toLocaleString()}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full border ${
                                statusStyles[order.status] || statusStyles.pending
                              }`}
                            >
                              {order.status || 'pending'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-ink-500 text-xs">{date}</td>
                          <td className="px-5 py-3.5">
                            <select
                              value={order.status || 'pending'}
                              onChange={(e) => handleStatusUpdate(order.id, e.target.value)}
                              aria-label={`Update status for order ${order.orderNumber || order.id}`}
                              className="px-2 py-1.5 text-xs font-medium rounded-md border border-border bg-surface focus:border-brand-500 focus:outline-none"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="completed">Completed</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}