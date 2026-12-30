'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProductCard } from './ProductCard';
import { getProducts } from '@/app/services/productService';

export const FeaturedProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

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
        // Prefer featured; fall back to the first 6 products
        const featured = normalized.filter((p: any) => p.featured);
        setProducts(featured.length > 0 ? featured.slice(0, 6) : normalized.slice(0, 6));
      }
      setLoading(false);
    };
    fetchProducts();
  }, []);

  return (
    <section className="py-16 sm:py-24 bg-surface border-y border-border">
      <div className="container-page">
        {/* Header */}
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-sm font-medium text-brand-600 uppercase tracking-wide">
              Collection
            </p>
            <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-ink-900">
              Featured products
            </h2>
            <p className="mt-2 text-sm sm:text-base text-ink-500 max-w-md">
              A selection from the current range.
            </p>
          </div>
          <Link
            href="/menu"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-brand-600 transition-colors whitespace-nowrap"
          >
            View all
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="bg-surface rounded-xl border border-border overflow-hidden"
              >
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
          <div className="rounded-xl border border-dashed border-border p-10 text-center">
            <p className="text-ink-600 font-medium">No products yet</p>
            <p className="text-sm text-ink-500 mt-1">
              Products will appear here once they&apos;re added in the admin panel.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {products.map((product, index) => (
              <ProductCard key={product.id || index} {...product} index={index} />
            ))}
          </div>
        )}

        {/* Mobile view-all */}
        {products.length > 0 && (
          <div className="mt-10 sm:hidden text-center">
            <Link
              href="/menu"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-700 hover:text-brand-600 transition-colors"
            >
              View all products
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};