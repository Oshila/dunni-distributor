'use client';

import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/app/providers/CartProvider';

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  image: string;
  price: number;
  sizes?: string[];
  colors?: string[];
  inStock?: boolean;
  index?: number;
}

export const ProductCard = ({
  id,
  name,
  description,
  image,
  price,
  sizes = ['M'],
  colors,
  inStock = true,
  index = 0,
}: ProductCardProps) => {
  const displaySizes = Array.isArray(sizes) && sizes.length > 0 ? sizes : ['M'];
  const [selectedSize, setSelectedSize] = useState(displaySizes[0]);
  const { addItem } = useCart();

  const displayPrice = price || 0;
  const displayName = name || 'Untitled product';
  const displayDescription = description || '';
  const displayImage = image || '/images/placeholder.jpg';

  const handleAdd = () => {
    if (!inStock) return;
    addItem(displayName, selectedSize, displayPrice, displayImage);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className="group flex flex-col bg-surface rounded-xl overflow-hidden border border-border hover:border-brand-200 hover:shadow-soft transition-all duration-200"
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-ink-100">
        <img
          src={displayImage}
          alt={displayName}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.src = '/images/placeholder.jpg';
          }}
        />
        {!inStock && (
          <div className="absolute inset-0 bg-surface/70 backdrop-blur-[2px] flex items-center justify-center">
            <span className="px-3 py-1 text-xs font-medium bg-ink-900 text-white rounded-full">
              Out of stock
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-col flex-1 p-4">
        <h3 className="text-base font-semibold text-ink-900 leading-snug line-clamp-1">
          {displayName}
        </h3>
        {displayDescription && (
          <p className="mt-1 text-sm text-ink-500 line-clamp-2 leading-relaxed">
            {displayDescription}
          </p>
        )}

        {/* Sizes */}
        {displaySizes.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {displaySizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                aria-pressed={selectedSize === size}
                className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors ${
                  selectedSize === size
                    ? 'bg-ink-900 text-white border-ink-900'
                    : 'bg-surface text-ink-600 border-border hover:border-ink-300'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        )}

        {/* Price + CTA */}
        <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-3">
          <span className="text-lg font-semibold text-ink-900 tabular-nums">
            ₦{displayPrice.toLocaleString()}
          </span>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!inStock}
            aria-label={inStock ? `Add ${displayName} to cart` : 'Out of stock'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 disabled:bg-ink-200 disabled:text-ink-400 disabled:cursor-not-allowed transition-colors"
          >
            <Plus size={15} />
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
};