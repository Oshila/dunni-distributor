'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus } from 'lucide-react';
import { useCart } from '@/app/providers/CartProvider';
import Link from 'next/link';
import { useEffect } from 'react';

export const CartDrawer = () => {
  const { items, removeItem, updateQuantity, total, itemCount, clearCart, isOpen, setIsOpen } =
    useCart();

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    if (isOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, setIsOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-ink-900/50 z-50"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-surface z-50 flex flex-col shadow-lift"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <div className="flex items-center gap-2.5">
                <ShoppingBag size={18} className="text-ink-800" />
                <h2 className="text-base font-semibold text-ink-900">Cart</h2>
                {itemCount > 0 && (
                  <span className="text-xs font-medium text-ink-500">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close cart"
                className="p-2 -mr-1 rounded-full hover:bg-ink-100 transition-colors"
              >
                <X size={18} className="text-ink-600" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-ink-100 flex items-center justify-center mb-4">
                    <ShoppingBag size={24} className="text-ink-400" />
                  </div>
                  <p className="text-ink-800 font-medium">Your cart is empty</p>
                  <p className="text-sm text-ink-500 mt-1 max-w-[220px]">
                    Browse the shop and add something you like.
                  </p>
                  <Link
                    href="/menu"
                    onClick={() => setIsOpen(false)}
                    className="mt-5 inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
                  >
                    Browse shop
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li key={item.id} className="flex gap-3 py-2">
                      <div className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden bg-ink-100">
                        <img
                          src={item.image || '/images/placeholder.jpg'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.src = '/images/placeholder.jpg';
                          }}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink-900 truncate">
                          {item.name}
                        </p>
                        <p className="text-xs text-ink-500 mt-0.5">
                          Size: {item.size}
                        </p>
                        <p className="text-sm font-semibold text-ink-900 mt-1 tabular-nums">
                          ₦{item.price.toLocaleString()}
                        </p>

                        <div className="flex items-center justify-between mt-2">
                          <div className="inline-flex items-center border border-border rounded-md">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              aria-label="Decrease quantity"
                              className="p-1.5 hover:bg-ink-100 rounded-l-md transition-colors"
                            >
                              <Minus size={12} className="text-ink-600" />
                            </button>
                            <span className="w-8 text-center text-sm font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              aria-label="Increase quantity"
                              className="p-1.5 hover:bg-ink-100 rounded-r-md transition-colors"
                            >
                              <Plus size={12} className="text-ink-600" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="p-1.5 text-ink-400 hover:text-danger hover:bg-red-50 rounded-md transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-border px-5 py-4 bg-surface">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-ink-600">Subtotal</span>
                  <span className="text-xl font-semibold text-ink-900 tabular-nums">
                    ₦{total.toLocaleString()}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={clearCart}
                    className="px-4 py-2.5 text-sm font-medium rounded-lg border border-border text-ink-600 hover:bg-ink-50 transition-colors"
                  >
                    Clear
                  </button>
                  <Link
                    href="/checkout"
                    onClick={() => setIsOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-medium rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition-colors"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};