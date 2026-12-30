'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { AdminSidebar } from '@/app/components/admin/AdminSidebar';
import { getProducts, deleteProduct } from '@/app/services/productService';
import { Package, Trash2, Plus, ImageOff } from 'lucide-react';

export default function AdminProductList() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const auth = localStorage.getItem('adminAuth');
    if (auth === 'true') {
      setIsAuthenticated(true);
      fetchProducts();
    } else {
      router.push('/admin');
    }
  }, [router]);

  const fetchProducts = async () => {
    setLoading(true);
    setError('');
    const result = await getProducts();
    if (result.success) setProducts(result.products);
    else setError('Could not load products.');
    setLoading(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This can't be undone.`)) return;
    setDeletingId(id);
    const result = await deleteProduct(id);
    if (result.success) {
      setProducts((p) => p.filter((x) => x.id !== id));
    } else {
      setError('Could not delete product.');
    }
    setDeletingId(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    router.push('/admin');
  };

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-canvas">
      <AdminSidebar onLogout={handleLogout} />

      <main className="lg:ml-64 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-semibold text-ink-900">Products</h1>
              <p className="mt-1 text-sm text-ink-500">
                {loading
                  ? 'Loading…'
                  : `${products.length} ${products.length === 1 ? 'product' : 'products'}`}
              </p>
            </div>
            <Link
              href="/admin-products"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
            >
              <Plus size={16} />
              Add product
            </Link>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-800 text-sm"
            >
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-surface rounded-xl border border-border overflow-hidden">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 p-4 border-b border-border last:border-0"
                >
                  <div className="w-12 h-12 rounded-md bg-ink-100 animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-1/3 bg-ink-100 rounded animate-pulse" />
                    <div className="h-3 w-2/3 bg-ink-100 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-surface rounded-xl border border-dashed border-border p-12 text-center">
              <Package size={36} className="text-ink-300 mx-auto mb-3" />
              <p className="text-ink-700 font-medium">No products yet</p>
              <p className="text-sm text-ink-500 mt-1">
                Add your first product to get started.
              </p>
              <Link
                href="/admin-products"
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                <Plus size={15} />
                Add product
              </Link>
            </div>
          ) : (
            <div className="bg-surface rounded-xl border border-border overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-ink-50 border-b border-border">
                    <tr>
                      {['Product', 'Category', 'Price', 'Status', ''].map((h) => (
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
                    {products.map((product) => (
                      <tr key={product.id} className="hover:bg-ink-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-12 h-12 rounded-md overflow-hidden bg-ink-100 flex-shrink-0 flex items-center justify-center">
                              {product.image ? (
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    const parent = e.currentTarget.parentElement;
                                    if (parent) {
                                      const icon = document.createElement('div');
                                      icon.innerHTML =
                                        '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-ink-400"><line x1="2" x2="22" y1="2" y2="22"/><line x1="3" x2="21" y1="3" y2="21"/><line x1="9" x2="9.01" y1="15" y2="15"/><path d="M21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/><circle cx="9" cy="9" r="2"/></svg>';
                                      parent.appendChild(icon);
                                    }
                                  }}
                                />
                              ) : (
                                <ImageOff size={18} className="text-ink-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-ink-900 truncate">
                                {product.name}
                              </p>
                              <p className="text-xs text-ink-500 truncate max-w-md">
                                {product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="inline-block px-2 py-0.5 text-xs font-medium rounded-md bg-ink-100 text-ink-700">
                            {product.category || 'Uncategorized'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-ink-900 tabular-nums">
                          ₦{(product.price || 0).toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5">
                          <span
                            className={`inline-flex px-2 py-0.5 text-xs font-medium rounded-full border ${
                              product.inStock
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {product.inStock ? 'In stock' : 'Out of stock'}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleDelete(product.id, product.name)}
                            disabled={deletingId === product.id}
                            aria-label={`Delete ${product.name}`}
                            className="p-1.5 text-ink-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        </td>
                      </tr>
                    ))}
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