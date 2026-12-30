'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Header } from '@/app/components/Header';
import { Footer } from '@/app/components/Footer';
import { CartDrawer } from '@/app/components/CartDrawer';
import { ProductCard } from '@/app/components/ProductCard';
import { getProducts } from '@/app/services/productService';

type SortKey = 'newest' | 'price-asc' | 'price-desc' | 'name';

export default function MenuPage() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || '';

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState<SortKey>('newest');

  useEffect(() => {
    const fetchProducts = async () => {
      const result = await getProducts();
      if (result.success) {
        const normalized = (result.products || []).map((p: any) => ({
          ...p,
          sizes: Array.isArray(p.sizes) ? p.sizes : ['M'],
          colors: Array.isArray(p.colors) ? p.colors : [],
          price: p.price || 0,
          inStock: p.inStock !== undefined ? p.inStock : true,
        }));
        setProducts(normalized);
      }
      setLoading(false);
    };
    fetchProducts();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.category && set.add(p.category));
    return Array.from(set).sort();
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];

    if (category) {
      list = list.filter((p) => p.category === category);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          (p.name || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q)
      );
    }

    switch (sort) {
      case 'price-asc':
        list.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price-desc':
        list.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
      case 'name':
        list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        break;
      default:
        // 'newest' — Firestore already returns createdAt desc
        break;
    }

    return list;
  }, [products, category, search, sort]);

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setSort('newest');
  };

  const hasFilters = search.trim() !== '' || category !== '' || sort !== 'newest';

  return (
    <>
      <Header />
      <main className="pt-24 pb-20 min-h-screen bg-canvas">
        <div className="container-page">
          {/* Page header */}
          <div className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink-900">
              Shop
            </h1>
            <p className="mt-2 text-ink-500">
              {loading
                ? 'Loading products…'
                : `${filtered.length} ${filtered.length === 1 ? 'product' : 'products'}`}
            </p>
          </div>

          {/* Controls */}
          <div className="flex flex-col lg:flex-row gap-3 mb-8">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search products…"
                aria-label="Search products"
                className="w-full pl-9 pr-3 py-2.5 text-sm rounded-lg border border-border bg-surface focus:border-brand-500 focus:ring-1 focus:ring-brand-500 outline-none transition-colors text-ink-800 placeholder-ink-400"
              />
            </div>

            {/* Category pills */}
            {categories.length > 0 && (
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar lg:order-2">
                <button
                  type="button"
                  onClick={() => setCategory('')}
                  className={`px-3 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors border ${
                    category === ''
                      ? 'bg-ink-900 text-white border-ink-900'
                      : 'bg-surface text-ink-600 border-border hover:border-ink-300'
                  }`}
                >
                  All
                </button>
                {categories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCategory(c)}
                    className={`px-3 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors border ${
                      category === c
                        ? 'bg-ink-900 text-white border-ink-900'
                        : 'bg-surface text-ink-600 border-border hover:border-ink-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort products"
              className="px-3 py-2.5 text-sm rounded-lg border border-border bg-surface focus:border-brand-500 focus:outline-none text-ink-700 lg:order-3"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>

          {/* Active filter summary */}
          {hasFilters && (
            <div className="flex items-center gap-2 mb-6 text-sm">
              <span className="text-ink-500">Filters:</span>
              {category && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface border border-border rounded-md text-ink-700">
                  {category}
                </span>
              )}
              {search.trim() && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-surface border border-border rounded-md text-ink-700">
                  &ldquo;{search.trim()}&rdquo;
                </span>
              )}
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-brand-600 hover:text-brand-700 font-medium ml-1"
              >
                <X size={14} />
                Clear
              </button>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-surface rounded-xl border border-border overflow-hidden">
                  <div className="aspect-square bg-ink-100 animate-pulse" />
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-ink-100 rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-ink-100 rounded animate-pulse w-full" />
                    <div className="h-8 bg-ink-100 rounded animate-pulse w-full mt-4" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <p className="text-ink-600 font-medium">No products available</p>
              <p className="text-sm text-ink-500 mt-1">
                Check back soon — new products are on the way.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <p className="text-ink-600 font-medium">No matches</p>
              <p className="text-sm text-ink-500 mt-1">
                Try a different search or clear the filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filtered.map((product, index) => (
                <ProductCard key={product.id || index} {...product} index={index} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}